// Calendar arithmetic uses UTC only for civil dates, with the actual day supplied by the Seoul clock.
export const changeDate = '2026-12-28';
export const dayNames = [...'일월화수목금토'];
const publicHolidays = new Map();
// Clinic-confirmed exceptions apply to these two dates only, before the public holiday rule.
const specialOpenings = new Set(['2026-12-25','2027-01-01']);
function holiday(title, ...dates) {
  for (const date of dates) publicHolidays.set(date,title);
}
// Korean national holidays. Sources: KASA 2026/2027 월력요항 and 2026 공휴일에 관한 법률 amendments.
// Sunday alone isn't treated as a holiday: the original schedule includes Sunday appointments.
for (const year of [2026,2027]) {
  for (const [monthDay, name] of Object.entries({
    '01-01':'신정','03-01':'삼일절','05-01':'노동절','05-05':'어린이날','06-06':'현충일',
    '07-17':'제헌절','08-15':'광복절','10-03':'개천절','10-09':'한글날','12-25':'성탄절'
  })) holiday(name,year+'-'+monthDay);
}
holiday('설 연휴','2026-02-16','2026-02-18','2027-02-06','2027-02-08');
holiday('설날','2026-02-17','2027-02-07');
holiday('추석 연휴','2026-09-24','2026-09-26','2027-09-14','2027-09-16');
holiday('추석','2026-09-25','2027-09-15');
holiday('부처님오신날','2026-05-24','2027-05-13');
holiday('지방선거일','2026-06-03');
holiday('대체공휴일','2026-03-02','2026-05-25','2026-08-17','2026-10-05',
  '2027-02-09','2027-05-03','2027-07-19','2027-08-16','2027-10-04','2027-10-11','2027-12-27');

export function seoulToday(instant = new Date()) {
  return new Intl.DateTimeFormat('sv-SE', {
    timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'
  }).format(instant);
}
export const keyOf = d => d.toISOString().slice(0,10);
export function parseDate(key) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) return null;
  const d = new Date(key+'T00:00:00Z');
  return Number.isFinite(d.valueOf()) && keyOf(d)===key && key>='1000-01-01' && key<='9999-12-31' ? d : null;
}
export function addDays(key,days) {
  const date = parseDate(key);
  date.setUTCDate(date.getUTCDate()+days);
  return keyOf(date);
}
export function moveMonth(key,step) {
  const date = parseDate(key);
  const last = new Date(Date.UTC(date.getUTCFullYear(),date.getUTCMonth()+step+1,0));
  const day = Math.min(date.getUTCDate(),last.getUTCDate());
  last.setUTCDate(day);
  return keyOf(last);
}
export function buildMonth(key) {
  const first = key.slice(0,7)+'-01';
  const leading = parseDate(first).getUTCDay();
  const count = parseDate(addDays(moveMonth(first,1),-1)).getUTCDate();
  return Array.from({length:7*Math.ceil((leading+count)/7)},(_,i)=>addDays(first,i-leading));
}
export function getSchedule(key) {
  const date = parseDate(key);
  if (!date) throw new RangeError('올바른 날짜를 선택해 주세요.');
  const dow = date.getUTCDay();
  const changed = key >= changeDate;
  const holidayName = publicHolidays.get(key);
  const regularClosure = (changed ? [0,3] : [2,4]).includes(dow);
  const closed = (reason) => ({state:'closed', label: reason, hours:'휴진',lunch:'해당 없음',holidayName});
  const unconfirmed = {state:'unknown',label:'진료 여부 확인 필요',hours:'확인 필요',lunch:'확인 필요'};
  if (key < '2026-01-01') return unconfirmed;
  if (specialOpenings.has(key)) {
    return {state:'open',label:'특별 진료',hours:'10:00 – 16:00',lunch:'확인 필요',holidayName,special:true};
  }
  if (holidayName) return closed('공휴일 휴진');
  if (regularClosure) return closed('정기 휴진');
  // Avoid asserting an opening on a holiday outside the verified calendar.
  if (key > '2027-12-31') return unconfirmed;
  if (changed) {
    const hours = {
      1: '10:00 – 20:00',
      2: '10:00 – 18:00',
      4: '10:00 – 18:00',
      5: '10:00 – 20:00',
      6: '10:00 – 16:00'
    };
    return {state:'open',label:'진료일',hours:hours[dow],lunch:dow===6?'없음':'13:00 – 14:00'};
  }
  return {state:'open',label:'진료일',hours:(dow===6||dow===0)?'10:00 – 16:00':'10:00 – 20:00',lunch:'13:00 – 14:00'};
}
