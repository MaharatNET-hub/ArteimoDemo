/* Arteimo Institute — shared interactions (demo only, no backend) */
document.addEventListener("DOMContentLoaded", () => {
  initLangToggle();
  initMobileMenu();
  initAccordion();
  initTabs();
  initReveal();
  initCalendarMock();
  initGuestCounter();
  initYear();
  initStickyBarSync();
  initLightbox();
});

/* ---------------- Gallery lightbox ---------------- */
function initLightbox() {
  const items = document.querySelectorAll(".lb-item");
  if (!items.length) return;
  const overlay = document.querySelector(".lb-overlay");
  const overlayImg = overlay?.querySelector("img");
  items.forEach((item) => {
    item.addEventListener("click", () => {
      const src = item.querySelector("img").src;
      if (overlay && overlayImg) {
        overlayImg.src = src;
        overlay.classList.add("open");
      }
    });
  });
  overlay?.addEventListener("click", () => overlay.classList.remove("open"));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") overlay?.classList.remove("open");
  });
}

/* ---------------- Language toggle (EN default, AR true RTL) ---------------- */
function applyLang(lang) {
  const html = document.documentElement;
  html.lang = lang;
  html.dir = lang === "ar" ? "rtl" : "ltr";

  document.querySelectorAll("[data-en]").forEach((el) => {
    const value = lang === "ar" ? (el.dataset.ar || el.dataset.en) : el.dataset.en;
    if (el.hasAttribute("data-i18n-html")) {
      el.innerHTML = value;
    } else {
      el.textContent = value;
    }
  });

  document.querySelectorAll("[data-en-placeholder]").forEach((el) => {
    el.placeholder = lang === "ar"
      ? (el.dataset.arPlaceholder || el.dataset.enPlaceholder)
      : el.dataset.enPlaceholder;
  });

  document.querySelectorAll(".lang-toggle button").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.lang === lang);
  });

  try { localStorage.setItem("arteimo-lang", lang); } catch (e) {}
}

function initLangToggle() {
  const saved = (() => {
    try { return localStorage.getItem("arteimo-lang"); } catch (e) { return null; }
  })();
  applyLang(saved === "ar" ? "ar" : "en");

  document.querySelectorAll(".lang-toggle button").forEach((btn) => {
    btn.addEventListener("click", () => applyLang(btn.dataset.lang));
  });
}

/* ---------------- Mobile menu ---------------- */
function initMobileMenu() {
  const burger = document.querySelector(".nav-burger");
  const menu = document.querySelector(".mobile-menu");
  if (!burger || !menu) return;
  burger.addEventListener("click", () => menu.classList.toggle("open"));
  menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => menu.classList.remove("open")));
}

/* ---------------- FAQ accordion ---------------- */
function initAccordion() {
  document.querySelectorAll(".accordion-item button").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".accordion-item");
      const wasOpen = item.classList.contains("open");
      item.parentElement.querySelectorAll(".accordion-item").forEach((i) => i.classList.remove("open"));
      if (!wasOpen) item.classList.add("open");
    });
  });
}

/* ---------------- Tabs (For Business) ---------------- */
function initTabs() {
  document.querySelectorAll(".tabs").forEach((tabGroup) => {
    const target = tabGroup.dataset.target;
    const panels = document.querySelectorAll(`.tab-panel[data-group="${target}"]`);
    tabGroup.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        tabGroup.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        panels.forEach((p) => p.classList.toggle("active", p.dataset.tab === btn.dataset.tab));
      });
    });
  });
}

/* ---------------- Scroll reveal ----------------
   Elements already near the viewport fade in immediately so the page never
   renders with blank sections (e.g. for JS-less previews, slow connections,
   or automated screenshots); elements further down animate in on scroll. */
function initReveal() {
  const items = document.querySelectorAll(".reveal");
  if (!items.length) return;
  if (!("IntersectionObserver" in window)) {
    items.forEach((i) => i.classList.add("in"));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in");
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px 400px 0px" });
  items.forEach((i) => io.observe(i));

  // Safety net: guarantee full visibility shortly after load regardless of
  // scroll position, so content is never permanently hidden.
  window.setTimeout(() => items.forEach((i) => i.classList.add("in")), 1200);
}

/* ---------------- Mock live-availability calendar ---------------- */
function initCalendarMock() {
  document.querySelectorAll(".booking-widget").forEach((widget) => {
    const grid = widget.querySelector(".cal-grid");
    if (!grid) return;
    const days = grid.querySelectorAll(".day:not(.dow)");
    days.forEach((day) => {
      if (day.classList.contains("disabled") || day.classList.contains("full")) return;
      day.addEventListener("click", () => {
        days.forEach((d) => d.classList.remove("selected"));
        day.classList.add("selected");
        const label = widget.querySelector(".selected-date-label");
        if (label) label.textContent = day.dataset.full || day.textContent;
      });
    });

    const slots = widget.querySelectorAll(".time-slots button:not(.full)");
    slots.forEach((slot) => {
      slot.addEventListener("click", () => {
        widget.querySelectorAll(".time-slots button").forEach((s) => s.classList.remove("selected"));
        slot.classList.add("selected");
      });
    });
  });
}

/* ---------------- Guest counter with live price calc (visual only) ---------------- */
function initGuestCounter() {
  document.querySelectorAll(".qty-control").forEach((control) => {
    const countEl = control.querySelector(".qty-count");
    const minus = control.querySelector(".qty-minus");
    const plus = control.querySelector(".qty-plus");
    const widget = control.closest(".booking-widget");
    const unitPrice = parseFloat(widget?.dataset.unitPrice || "0");
    const totalEl = widget?.querySelector(".total-amount");
    const min = 1, max = parseInt(control.dataset.max || "8", 10);

    function render() {
      const n = parseInt(countEl.textContent, 10);
      minus.disabled = n <= min;
      plus.disabled = n >= max;
      if (totalEl) totalEl.textContent = `AED ${(n * unitPrice).toLocaleString()}`;
    }
    minus?.addEventListener("click", () => {
      let n = parseInt(countEl.textContent, 10);
      if (n > min) { countEl.textContent = n - 1; render(); }
    });
    plus?.addEventListener("click", () => {
      let n = parseInt(countEl.textContent, 10);
      if (n < max) { countEl.textContent = n + 1; render(); }
    });
    render();
  });
}

function initYear() {
  document.querySelectorAll(".js-year").forEach((el) => (el.textContent = new Date().getFullYear()));
}

/* ---------------- Sticky mobile book bar mirrors main CTA ---------------- */
function initStickyBarSync() {
  const bar = document.querySelector(".sticky-book-bar");
  const anchor = document.querySelector("[data-book-anchor]");
  if (!bar || !anchor) return;
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => bar.classList.toggle("is-hidden", e.isIntersecting)),
    { threshold: 0 }
  );
  io.observe(anchor);
}
