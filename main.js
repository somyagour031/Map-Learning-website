/* ==========================================================================
   GeoAtlas: Shared UI Behaviors
   - Mobile Navigation Drawer Toggle
   - Night Atlas / Study Parchment Theme Switcher (DOM + localStorage)
   - Footer Year Sync
   ========================================================================== */

(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    var navToggle = document.getElementById("navToggle");
    var mainNav = document.getElementById("mainNav");
    var themeToggle = document.getElementById("themeToggle");
    var yearSpan = document.getElementById("currentYear");

    if (yearSpan) {
      yearSpan.textContent = String(new Date().getFullYear());
    }

    if (navToggle && mainNav) {
      navToggle.addEventListener("click", function () {
        var isOpen = mainNav.classList.toggle("is-open");
        navToggle.setAttribute("aria-expanded", String(isOpen));
        navToggle.textContent = isOpen ? "Close" : "Menu";
      });
    }

    function applyTheme(themeName) {
      if (themeName === "dark") {
        document.documentElement.setAttribute("data-theme", "dark");
        if (themeToggle) {
          themeToggle.textContent = "Day Atlas";
        }
      } else {
        document.documentElement.removeAttribute("data-theme");
        if (themeToggle) {
          themeToggle.textContent = "Night Atlas";
        }
      }
    }

    var savedTheme = "light";
    try {
      savedTheme = localStorage.getItem("geoatlas_theme") || "light";
    } catch (e) {
      savedTheme = "light";
    }
    applyTheme(savedTheme);

    if (themeToggle) {
      themeToggle.addEventListener("click", function () {
        var current = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
        var next = current === "dark" ? "light" : "dark";
        applyTheme(next);
        try {
          localStorage.setItem("geoatlas_theme", next);
        } catch (e) {
          // Ignore storage unavailability
        }
      });
    }
  });
})();
