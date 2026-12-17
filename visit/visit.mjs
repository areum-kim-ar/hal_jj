import {getSchedule, dayNames, parseDate, seoulToday, buildMonth, addDays, moveMonth} from './calendar.mjs';

const $ = selector => document.querySelector(selector);
const days = $('#days');
const dateFromURL = () => {
  const key = new URLSearchParams(location.hash.slice(1)).get('date') || new URL(location.href).searchParams.get('date');
  return key && parseDate(key) && key > '1001-01-01' && key < '9998-12-31' ? key : null;
};
let today = seoulToday();
let selected = dateFromURL() || today;
const dateLabel = (key, year=false) => {
  const d = parseDate(key);
  return (year ? d.getUTCFullYear()+'년 ' : '') + (d.getUTCMonth()+1)+'월 '+d.getUTCDate()+'일 '+dayNames[d.getUTCDay()]+'요일';
};
const holidayLabel = (schedule) => schedule.holidayName ? schedule.holidayName+' ' : '';

function render() {
  const current = parseDate(selected);
  const schedule = getSchedule(selected);
  $('#month').textContent = current.getUTCFullYear() + '년 ' + (current.getUTCMonth()+1) + '월';
  const cells = document.createDocumentFragment();
  for (const key of buildMonth(selected)) {
    const info = getSchedule(key);
    const cell = document.createElement('button');
    const number = document.createElement('span');
    const date = parseDate(key);
    number.textContent = date.getUTCDate();
    cell.type = 'button';
    cell.dataset.day = key;
    if (key.slice(0,7) !== selected.slice(0,7)) cell.classList.add('outside');
    if (info.special) cell.classList.add('special');
    else if (info.holidayName) cell.classList.add('holiday');
    cell.setAttribute('aria-label',dateLabel(key,true)+' '+holidayLabel(info)+info.label);
    cell.setAttribute('aria-pressed',String(selected===key));
    if (key===today) cell.setAttribute('aria-current','date');
    cell.tabIndex = selected===key ? 0 : -1;
    cell.append(number);
    cells.append(cell);
  }
  days.replaceChildren(cells);
  const time = $('#chosen time');
  time.dateTime = selected;
  time.textContent = dateLabel(selected);
  $('#result').dataset.state = schedule.state;
  $('#status').textContent = schedule.label;
  $('#hours').textContent = schedule.hours;
  $('#lunch').textContent = schedule.lunch;
  const extra = $('#extra');
  let message = '';
  if (schedule.state==='unknown') message = '해당 연도의 공휴일과 진료 일정은 한의원에 문의해 주세요.';
  if (schedule.special) message = schedule.holidayName+' 점심시간은 한의원에 문의해 주세요.';
  else if (schedule.holidayName) message = schedule.holidayName+'에는 진료하지 않습니다.';
  $('#holidayNotice').hidden = selected < '2026-12-01' || selected > '2027-01-31';
  extra.textContent = message;
  extra.hidden = !message;
  $('#prev').disabled = selected.slice(0,7)<='1001-01';
  $('#next').disabled = selected.slice(0,7)>='9998-12';
}
function selectDate(key, focus=false) {
  if (!parseDate(key) || key<'1001-01-01' || key>'9998-12-31') return;
  selected = key;
  render();
  if (focus) days.querySelector('[aria-pressed="true"]').focus({preventScroll:true});
}
days.addEventListener('click',e=>{
  const target = e.target.closest('[data-day]');
  if (target) {
    selectDate(target.dataset.day,e.detail===0);
    if (e.detail!==0 && matchMedia("(max-width:810px)").matches) {
      const result = $("#result");
      if (result.getBoundingClientRect().bottom > $(".actions").getBoundingClientRect().top) {
        result.scrollIntoView({block:"nearest",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant":"smooth"});
      }
    }
  }
});
days.addEventListener('keydown',e=>{
  const increments={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7};
  if (e.key in increments) {
    e.preventDefault();
    selectDate(addDays(selected,increments[e.key]),true);
  }
  if (e.key==='PageUp' || e.key==='PageDown') {
    e.preventDefault();
    selectDate(moveMonth(selected,e.key==='PageUp'?-1:1),true);
  }
});
$('#today').onclick = ()=>{ today=seoulToday(); selectDate(today); };
$('#prev').onclick = ()=>selectDate(moveMonth(selected,-1));
$('#next').onclick = ()=>selectDate(moveMonth(selected,1));
window.addEventListener('hashchange',()=>selectDate(dateFromURL()||seoulToday()));
function updateDay() {
  const now = seoulToday();
  if (today!==now) {
    const follow = selected===today && !dateFromURL();
    today=now;
    selectDate(follow ? today : selected);
  }
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden) updateDay()});
setInterval(updateDay,60000);
render();

const share = $('#sharing');
const fallback = $('#manualCopy');
let toastTimer;
async function copy(text,feedback) {
  try {
    await navigator.clipboard.writeText(text);
    if (share.open) share.close();
    $('#toast').textContent = feedback;
    $('#toast').classList.add('show');
    clearTimeout(toastTimer);
    toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),2300);
  } catch {
    if (share.open) share.close();
    const input = fallback.querySelector('input');
    input.value=text;
    fallback.showModal();
    input.focus();
    input.select();
  }
}
// Keep the share link and the social preview on the same revision.
const link = $('meta[property="og:url"]').content;
for (const field of share.querySelectorAll('.linkField')) {
  field.addEventListener('click',()=>field.select());
}
$('#baseLink').value = link;
$('#shareButton').onclick = ()=>{
  $('#copyDate span').textContent = dateLabel(selected,true).slice(0,-4) + ' 링크 복사';
  $('#datedLink').value = link+'#date='+selected;
  share.showModal();
};
$('#copyPage').onclick = ()=>copy(link,'방문 안내 링크를 복사했어요.');
$('#copyDate').onclick = ()=>copy($('#datedLink').value,'선택한 날짜의 링크를 복사했어요.');
$('#copyAddress').onclick = ()=>copy($('#street').textContent,'주소를 복사했어요.');
for (const dialog of [share,fallback]) {
  dialog.querySelector('.dismiss').onclick = ()=>dialog.close();
  dialog.addEventListener('click',event=>{
    if (event.target!==dialog) return;
    const rect=dialog.getBoundingClientRect();
    if (event.clientX<rect.left || event.clientX>rect.right || event.clientY<rect.top || event.clientY>rect.bottom) dialog.close();
  });
}
