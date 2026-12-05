
document.addEventListener("DOMContentLoaded", async function () {
    const container = document.getElementById("common-header");

    if (!container) return;

    try {
        const response = await fetch("/common/menu.html");

        if (!response.ok) {
            throw new Error("공통 메뉴 파일을 불러오지 못했습니다.");
        }

        container.innerHTML = await response.text();

        // Lucide 아이콘 초기화
        if (window.lucide) {
            lucide.createIcons();
        }

        const menuBtn = document.getElementById("mobileMenuBtn");
        const mobileMenu = document.getElementById("mobileMenu");
        const openIcon = document.getElementById("menuOpenIcon");
        const closeIcon = document.getElementById("menuCloseIcon");

        if (!menuBtn || !mobileMenu) return;

        // 모바일 메뉴 열기 / 닫기
        function closeMobileMenu() {
            mobileMenu.classList.add("hidden");
            openIcon?.classList.remove("hidden");
            closeIcon?.classList.add("hidden");
            menuBtn.setAttribute("aria-expanded", "false");
            menuBtn.setAttribute("aria-label", "메뉴 열기");
        }

        function toggleMobileMenu() {
            const isOpen = !mobileMenu.classList.contains("hidden");

            mobileMenu.classList.toggle("hidden");

            openIcon?.classList.toggle("hidden", !isOpen);
            closeIcon?.classList.toggle("hidden", isOpen);

            menuBtn.setAttribute("aria-expanded", String(!isOpen));
            menuBtn.setAttribute("aria-label", isOpen ? "메뉴 열기" : "메뉴 닫기");
        }

        menuBtn.addEventListener("click", toggleMobileMenu);

        // 메뉴 링크 클릭 시 자동 닫기
        mobileMenu.querySelectorAll("a").forEach(link => {
            link.addEventListener("click", closeMobileMenu);
        });

        // PC 화면으로 전환하면 모바일 메뉴 닫기
        window.addEventListener("resize", function () {
            if (window.innerWidth >= 768) {
                closeMobileMenu();
            }
        });

    } catch (error) {
        console.error("공통 메뉴 로딩 오류:", error);
    }
});

// 1. Lucide Icons 초기화
    lucide.createIcons();

    // 2. 모바일 메뉴 토글
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const mobileMenu = document.getElementById('mobileMenu');
    const menuOpenIcon = document.getElementById('menuOpenIcon');
    const menuCloseIcon = document.getElementById('menuCloseIcon');

    function toggleMobileMenu() {
        const isOpen = !mobileMenu.classList.contains('hidden');
        if (isOpen) {
            mobileMenu.classList.add('hidden');
            menuOpenIcon.classList.remove('hidden');
            menuCloseIcon.classList.add('hidden');
        } else {
            mobileMenu.classList.remove('hidden');
            menuOpenIcon.classList.add('hidden');
            menuCloseIcon.classList.remove('hidden');
        }
    }
    mobileMenuBtn.addEventListener('click', toggleMobileMenu);
