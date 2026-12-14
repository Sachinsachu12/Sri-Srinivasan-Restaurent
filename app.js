(() => {
  const deck = document.getElementById("horizontalDeck");
  const pages = Array.from(document.querySelectorAll(".h-page"));
  const navPills = Array.from(document.querySelectorAll(".nav-pill"));
  const appTabs = Array.from(document.querySelectorAll(".app-tab"));
  const dotBtns = Array.from(document.querySelectorAll(".dot-btn"));
  const pageTriggers = Array.from(document.querySelectorAll("[data-page]"));
  const prevBtn = document.getElementById("prevPageBtn");
  const nextBtn = document.getElementById("nextPageBtn");
  const counterEl = document.getElementById("pageCounter");
  const filterBtns = Array.from(document.querySelectorAll(".filter-btn"));
  const dishCards = Array.from(document.querySelectorAll(".dish-card"));
  const copyAddressBtn = document.getElementById("copyAddressBtn");
  const contactForm = document.getElementById("contactForm");
  const toastEl = document.getElementById("toast");

  let currentIndex = 0;
  let wheelLock = false;

  function updateActiveUI(index) {
    currentIndex = Math.max(0, Math.min(index, pages.length - 1));

    navPills.forEach((pill) => {
      const target = Number(pill.dataset.page);
      pill.classList.toggle("is-active", target === currentIndex);
    });

    appTabs.forEach((tab) => {
      const target = Number(tab.dataset.page);
      tab.classList.toggle("is-active", target === currentIndex);
    });

    dotBtns.forEach((dot) => {
      const target = Number(dot.dataset.page);
      dot.classList.toggle("is-active", target === currentIndex);
    });

    if (counterEl) {
      counterEl.textContent = `0${currentIndex + 1} / 0${pages.length}`;
    }

    if (prevBtn) prevBtn.disabled = currentIndex === 0;
    if (nextBtn) nextBtn.disabled = currentIndex === pages.length - 1;
  }

  function goToPage(index) {
    const clamped = Math.max(0, Math.min(index, pages.length - 1));
    const targetPage = pages[clamped];
    if (!targetPage || !deck) return;

    deck.scrollTo({
      left: targetPage.offsetLeft,
      behavior: "smooth",
    });
    updateActiveUI(clamped);
  }

  // Click handlers for nav pills, dots, brand, and CTA buttons
  pageTriggers.forEach((el) => {
    el.addEventListener("click", () => {
      const target = Number(el.dataset.page);
      if (!Number.isNaN(target)) {
        goToPage(target);
      }
    });
  });

  if (prevBtn) {
    prevBtn.addEventListener("click", () => goToPage(currentIndex - 1));
  }
  if (nextBtn) {
    nextBtn.addEventListener("click", () => goToPage(currentIndex + 1));
  }

  // Sync active indicator when user swipes or scrolls horizontally
  let scrollTimer = null;
  if (deck) {
    deck.addEventListener("scroll", () => {
      window.clearTimeout(scrollTimer);
      scrollTimer = window.setTimeout(() => {
        const pageWidth = deck.clientWidth || window.innerWidth;
        const approxIndex = Math.round(deck.scrollLeft / pageWidth);
        updateActiveUI(approxIndex);
      }, 60);
    });

    // Map vertical mouse-wheel scrolling to horizontal page navigation when page doesn't need vertical scroll
    deck.addEventListener(
      "wheel",
      (event) => {
        const activePage = pages[currentIndex];
        if (!activePage) return;

        const canScrollVertically = activePage.scrollHeight > activePage.clientHeight + 4;
        const atTop = activePage.scrollTop <= 0;
        const atBottom =
          activePage.scrollTop + activePage.clientHeight >= activePage.scrollHeight - 2;

        if (canScrollVertically) {
          if (event.deltaY > 0 && !atBottom) return;
          if (event.deltaY < 0 && !atTop) return;
        }

        if (Math.abs(event.deltaY) > Math.abs(event.deltaX) && Math.abs(event.deltaY) > 12) {
          event.preventDefault();
          if (wheelLock) return;
          wheelLock = true;
          goToPage(currentIndex + (event.deltaY > 0 ? 1 : -1));
          window.setTimeout(() => {
            wheelLock = false;
          }, 420);
        }
      },
      { passive: false }
    );
  }

  // Keyboard arrow navigation
  window.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight") {
      goToPage(currentIndex + 1);
    } else if (event.key === "ArrowLeft") {
      goToPage(currentIndex - 1);
    }
  });

  // Menu cuisine filter
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });

      dishCards.forEach((card) => {
        const match = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("is-hidden", !match);
      });
    });
  });

  // Copy address action with toast feedback
  let toastTimer = null;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.hidden = true;
    }, 2400);
  }

  if (copyAddressBtn) {
    copyAddressBtn.addEventListener("click", async () => {
      const address =
        "Sri Srinivasan Restaurant, VXGP+HV7, Anaicut, Tamil Nadu 632101 (K. Natarajan Business Complex, Anaicut)";
      try {
        await navigator.clipboard.writeText(address);
        showToast("Address copied to clipboard");
      } catch {
        showToast("Address: VXGP+HV7, Anaicut, Tamil Nadu 632101");
      }
    });
  }

  if (contactForm) {
    contactForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const name = document.getElementById("visitorName")?.value.trim() || "Guest";
      const service = document.getElementById("serviceType")?.value || "Dine-In";
      const note = document.getElementById("visitorNote")?.value.trim() || "";
      const summary = `Sri Srinivasan Restaurant (${service}) — ${name}: ${note}`;

      try {
        await navigator.clipboard.writeText(summary);
        showToast("Inquiry note copied! Share on Instagram or at the counter.");
      } catch {
        showToast(`Inquiry ready for ${name} (${service})`);
      }
      contactForm.reset();
    });
  }

  updateActiveUI(0);
})();
