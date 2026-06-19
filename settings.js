/* ============================================================
   Site settings loader
   Reads public company settings from data/site-settings.json.
   No secrets, authentication, payment, or backend behavior.
   ============================================================ */
(function () {
  "use strict";

  var SETTINGS_URL = "data/site-settings.json";

  function isFilled(value) {
    return value !== undefined && value !== null && String(value).trim() !== "";
  }

  function text(value) {
    return isFilled(value) ? String(value).trim() : "";
  }

  function hideGroup(el) {
    if (!el) return;
    var group = el.closest("[data-setting-row], li, .contact-detail");
    (group || el).hidden = true;
  }

  function showGroup(el) {
    if (!el) return;
    var group = el.closest("[data-setting-row], li, .contact-detail");
    (group || el).hidden = false;
  }

  function setText(key, value) {
    document.querySelectorAll('[data-setting-text="' + key + '"]').forEach(function (el) {
      var next = text(value);
      var prefix = el.getAttribute("data-setting-prefix") || "";

      if (key === "phone" && !next) {
        hideGroup(el);
        return;
      }

      if ((key === "address" || key === "serviceArea") && !next) {
        hideGroup(el);
        return;
      }

      el.textContent = prefix + next;
      showGroup(el);
    });
  }

  function setEmail(email) {
    var clean = text(email);

    document.querySelectorAll('[data-setting-link="email"]').forEach(function (el) {
      if (!clean) {
        hideGroup(el);
        return;
      }
      el.textContent = clean;
      el.href = "mailto:" + clean;
      showGroup(el);
    });
  }

  function setMap(address, mapUrl) {
    var cleanAddress = text(address);
    var cleanMapUrl = text(mapUrl);

    document.querySelectorAll('[data-setting-link="mapUrl"]').forEach(function (el) {
      if (!cleanAddress) {
        hideGroup(el);
        return;
      }

      el.textContent = cleanAddress;
      if (cleanMapUrl) {
        el.href = cleanMapUrl;
        el.target = "_blank";
        el.rel = "noopener noreferrer";
      } else {
        el.removeAttribute("href");
        el.removeAttribute("target");
        el.removeAttribute("rel");
      }
      showGroup(el);
    });
  }

  function setPhone(settings) {
    var phone = text(settings.phone);
    var enabled = settings.phoneEnabled === true && phone;

    document.querySelectorAll('[data-setting-text="phone"]').forEach(function (el) {
      if (!enabled) {
        hideGroup(el);
        return;
      }
      el.textContent = phone;
      showGroup(el);
    });

    document.querySelectorAll('[data-setting-link="phone"]').forEach(function (el) {
      if (!enabled) {
        hideGroup(el);
        return;
      }
      el.textContent = phone;
      el.href = "tel:" + phone.replace(/[^+\d]/g, "");
      showGroup(el);
    });
  }

  function applyPortalUrl(el, url) {
    var clean = text(url) || "#";
    var placeholder = clean === "#";

    el.href = clean;

    if (placeholder) {
      el.classList.add("is-placeholder");
      el.setAttribute("aria-disabled", "true");
      el.setAttribute("title", "Portal link coming soon");
      el.removeAttribute("target");
      el.removeAttribute("rel");
      return;
    }

    el.classList.remove("is-placeholder");
    el.removeAttribute("aria-disabled");
    el.removeAttribute("title");
    el.target = "_blank";
    el.rel = "noopener noreferrer";
  }

  function setPortalLinks(settings) {
    var enabled = settings.portalButtonsEnabled !== false;
    var customerKeys = ["ownerPortalUrl", "tenantPortalUrl", "vendorPortalUrl"];

    document.querySelectorAll("[data-login-menu]").forEach(function (group) {
      group.hidden = !enabled;
    });

    customerKeys.forEach(function (key) {
      var url = text(settings[key]);

      document.querySelectorAll('[data-settings-link="' + key + '"]').forEach(function (el) {
        if (!enabled) {
          hideGroup(el);
          return;
        }

        applyPortalUrl(el, url);
        showGroup(el);
      });
    });

    document.querySelectorAll('[data-settings-link="teamLoginUrl"]').forEach(function (el) {
      var url = text(settings.teamLoginUrl);
      applyPortalUrl(el, url);
      showGroup(el);
    });
  }

  function setFormActions(email) {
    var clean = text(email);
    if (!clean) return;

    document.querySelectorAll('[data-setting-form-action="email"]').forEach(function (form) {
      form.action = "https://formsubmit.co/" + clean;
    });
  }

  function applySettings(settings) {
    if (!settings || typeof settings !== "object") return;

    setEmail(settings.email);
    setFormActions(settings.email);
    setPhone(settings);
    setText("companyName", settings.companyName);
    setText("serviceArea", settings.serviceArea);
    setText("address", settings.address);
    setMap(settings.address, settings.mapUrl);
    setPortalLinks(settings);
  }

  fetch(SETTINGS_URL, { cache: "no-store" })
    .then(function (response) {
      if (!response.ok) throw new Error("Unable to load site settings");
      return response.json();
    })
    .then(applySettings)
    .catch(function () {
      document.querySelectorAll('[data-setting-text="phone"]').forEach(hideGroup);
      document.querySelectorAll('[data-setting-text="address"]').forEach(hideGroup);
      document.querySelectorAll('[data-setting-link="mapUrl"]').forEach(hideGroup);
    });
})();
