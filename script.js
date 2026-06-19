/* ============================================================
   Goto Property Management - shared static site behavior
   Vanilla JS only. No backend, login, payment, or API behavior.
   ============================================================ */
(function () {
  "use strict";

  var header = document.querySelector(".site-header");
  var navToggle = document.getElementById("navToggle");
  var navMenu = document.getElementById("navMenu");
  var loginMenus = document.querySelectorAll("[data-login-menu]");
  var revealEls = document.querySelectorAll(".reveal");
  var forms = document.querySelectorAll("[data-validate-form]");

  function onScroll() {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 8);
  }

  function closeMenu() {
    if (!navMenu || !navToggle) return;
    navMenu.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
    closeLoginMenus();
  }

  function setLoginOpen(menu, open) {
    if (!menu) return;
    var toggle = menu.querySelector(".login-toggle");
    menu.classList.toggle("open", open);
    if (toggle) toggle.setAttribute("aria-expanded", open ? "true" : "false");
  }

  function closeLoginMenus(except) {
    loginMenus.forEach(function (menu) {
      if (menu === except) return;
      setLoginOpen(menu, false);
    });
  }

  function setInvalid(field, isInvalid) {
    if (!field) return;
    field.classList.toggle("invalid", isInvalid);
    field.setAttribute("aria-invalid", isInvalid ? "true" : "false");
  }

  function isEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || "").trim());
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (navToggle && navMenu) {
    navToggle.addEventListener("click", function () {
      var open = navMenu.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });

    navMenu.addEventListener("click", function (event) {
      if (event.target.tagName === "A") closeMenu();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeMenu();
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 760) closeMenu();
    });
  }

  loginMenus.forEach(function (menu) {
    var toggle = menu.querySelector(".login-toggle");
    if (!toggle) return;

    toggle.addEventListener("click", function (event) {
      event.preventDefault();
      var nextOpen = !menu.classList.contains("open");
      closeLoginMenus(menu);
      setLoginOpen(menu, nextOpen);
    });

    menu.addEventListener("keydown", function (event) {
      if (event.key !== "Escape") return;
      setLoginOpen(menu, false);
      toggle.focus();
    });
  });

  document.addEventListener("click", function (event) {
    var disabledLink = event.target.closest("a[aria-disabled='true']");
    if (disabledLink) event.preventDefault();

    if (!event.target.closest("[data-login-menu]")) {
      closeLoginMenus();
    }
  });

  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14, rootMargin: "0px 0px -40px 0px" });

    revealEls.forEach(function (el) { observer.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  forms.forEach(function (form) {
    form.addEventListener("input", function (event) {
      if (event.target.classList.contains("invalid")) {
        setInvalid(event.target, false);
      }
    });

    form.addEventListener("submit", function (event) {
      var requiredFields = form.querySelectorAll("[required]");
      var firstInvalid = null;

      requiredFields.forEach(function (field) {
        var bad = false;

        if (field.type === "email") {
          bad = !isEmail(field.value);
        } else if (field.tagName === "SELECT") {
          bad = !field.value;
        } else {
          bad = !String(field.value || "").trim();
        }

        setInvalid(field, bad);
        if (bad && !firstInvalid) firstInvalid = field;
      });

      if (firstInvalid) {
        event.preventDefault();
        firstInvalid.focus();
      }

      // Valid forms submit natively to the configured static form endpoint.
      // This intentionally does not use mailto, fetch, payment processing,
      // account creation, or any client-side authentication flow.
    });
  });
})();
