/* ==========================================================================
   GeoAtlas: Study Planner Form Validation & Dynamic DOM Plan Generator
   - Custom JavaScript Validation (live blur/input + submit checks)
   - Inline Error Messaging + Accessible aria-invalid State
   - Dynamic Study Plan Card Generation via DOM Manipulation
   ========================================================================== */

(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    var form = document.getElementById("studyPlanForm");
    if (!form) {
      return;
    }

    var studentName = document.getElementById("studentName");
    var enrollmentId = document.getElementById("enrollmentId");
    var studentEmail = document.getElementById("studentEmail");
    var weeklyHours = document.getElementById("weeklyHours");
    var focusRegion = document.getElementById("focusRegion");
    var notesInput = document.getElementById("notesInput");
    var charCountLabel = document.getElementById("charCountLabel");
    var resetBtn = document.getElementById("resetFormBtn");
    var outputCard = document.getElementById("planOutputCard");
    var outputBody = document.getElementById("planOutputBody");

    function setFieldState(inputEl, errorElId, errorMessage) {
      var errEl = document.getElementById(errorElId);
      if (errEl) {
        errEl.textContent = errorMessage || "";
      }
      if (!inputEl) {
        return !errorMessage;
      }
      if (errorMessage) {
        inputEl.classList.add("is-invalid");
        inputEl.classList.remove("is-valid");
        inputEl.setAttribute("aria-invalid", "true");
        return false;
      }
      inputEl.classList.remove("is-invalid");
      inputEl.classList.add("is-valid");
      inputEl.setAttribute("aria-invalid", "false");
      return true;
    }

    function validateName() {
      var val = studentName.value.trim();
      if (!val) {
        return setFieldState(studentName, "studentNameError", "Full name is required.");
      }
      if (!/^[A-Za-z][A-Za-z\s.'-]{1,58}$/.test(val)) {
        return setFieldState(
          studentName,
          "studentNameError",
          "Enter at least 2 letters using alphabetic characters only."
        );
      }
      return setFieldState(studentName, "studentNameError", "");
    }

    function validateEnrollment() {
      var val = enrollmentId.value.trim().toUpperCase();
      enrollmentId.value = val;
      if (!val) {
        return setFieldState(enrollmentId, "enrollmentIdError", "Enrollment / Roll ID is required.");
      }
      if (!/^[A-Z0-9]{6,15}$/.test(val)) {
        return setFieldState(
          enrollmentId,
          "enrollmentIdError",
          "Must be 6–15 alphanumeric characters with no spaces (e.g., BTTC26O1127)."
        );
      }
      return setFieldState(enrollmentId, "enrollmentIdError", "");
    }

    function validateEmail() {
      var val = studentEmail.value.trim();
      if (!val) {
        return setFieldState(studentEmail, "studentEmailError", "Email address is required.");
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val)) {
        return setFieldState(studentEmail, "studentEmailError", "Enter a valid email address (name@domain.com).");
      }
      return setFieldState(studentEmail, "studentEmailError", "");
    }

    function validateHours() {
      var raw = weeklyHours.value.trim();
      var num = Number(raw);
      if (!raw || Number.isNaN(num)) {
        return setFieldState(weeklyHours, "weeklyHoursError", "Enter your weekly study hours (1–20).");
      }
      if (!Number.isInteger(num) || num < 1 || num > 20) {
        return setFieldState(weeklyHours, "weeklyHoursError", "Study hours must be a whole number between 1 and 20.");
      }
      return setFieldState(weeklyHours, "weeklyHoursError", "");
    }

    function validateRegion() {
      if (!focusRegion.value) {
        return setFieldState(focusRegion, "focusRegionError", "Please select a primary map focus.");
      }
      return setFieldState(focusRegion, "focusRegionError", "");
    }

    function validateDifficulty() {
      var selected = form.querySelector('input[name="difficulty"]:checked');
      if (!selected) {
        return setFieldState(null, "difficultyError", "Choose your preferred difficulty level.");
      }
      return setFieldState(null, "difficultyError", "");
    }

    function validateFeatures() {
      var checked = form.querySelectorAll('input[name="studyFeatures"]:checked');
      if (checked.length === 0) {
        return setFieldState(null, "studyFeaturesError", "Select at least one learning feature.");
      }
      return setFieldState(null, "studyFeaturesError", "");
    }

    function validateNotes() {
      var val = notesInput.value.trim();
      if (val.length < 15) {
        return setFieldState(
          notesInput,
          "notesInputError",
          "Please enter at least 15 characters describing your study goal or feedback."
        );
      }
      return setFieldState(notesInput, "notesInputError", "");
    }

    studentName.addEventListener("blur", validateName);
    enrollmentId.addEventListener("blur", validateEnrollment);
    studentEmail.addEventListener("blur", validateEmail);
    weeklyHours.addEventListener("blur", validateHours);
    focusRegion.addEventListener("change", validateRegion);

    notesInput.addEventListener("input", function () {
      charCountLabel.textContent = notesInput.value.length + " / 300 characters";
      if (notesInput.classList.contains("is-invalid")) {
        validateNotes();
      }
    });

    var radioInputs = form.querySelectorAll('input[name="difficulty"]');
    for (var i = 0; i < radioInputs.length; i++) {
      radioInputs[i].addEventListener("change", validateDifficulty);
    }

    var checkInputs = form.querySelectorAll('input[name="studyFeatures"]');
    for (var j = 0; j < checkInputs.length; j++) {
      checkInputs[j].addEventListener("change", validateFeatures);
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      var checks = [
        validateName(),
        validateEnrollment(),
        validateEmail(),
        validateHours(),
        validateRegion(),
        validateDifficulty(),
        validateFeatures(),
        validateNotes()
      ];

      var allValid = checks.every(Boolean);
      if (!allValid) {
        var firstInvalid = form.querySelector(".is-invalid");
        if (firstInvalid) {
          firstInvalid.focus();
        }
        return;
      }

      var difficultyVal = form.querySelector('input[name="difficulty"]:checked').value;
      var featureEls = form.querySelectorAll('input[name="studyFeatures"]:checked');
      var featureValues = [];
      for (var k = 0; k < featureEls.length; k++) {
        featureValues.push(featureEls[k].value);
      }

      var hoursNum = parseInt(weeklyHours.value.trim(), 10);
      var dailyMinutes = Math.round((hoursNum * 60) / 5);

      // Build Personalized Study Plan Card via DOM manipulation
      outputBody.innerHTML = "";

      var intro = document.createElement("p");
      intro.textContent =
        "Prepared for " +
        studentName.value.trim() +
        " (" +
        enrollmentId.value.trim() +
        ") • Verified Email: " +
        studentEmail.value.trim();

      var dl = document.createElement("dl");
      dl.className = "definition-list";

      var summaryPairs = [
        ["Primary Focus", focusRegion.value],
        ["Difficulty Tier", difficultyVal],
        ["Weekly Commitment", hoursNum + " hrs/week (~" + dailyMinutes + " mins/day, Mon–Fri)"],
        ["Selected Modules", featureValues.join(", ")],
        ["Student Notes", notesInput.value.trim()]
      ];

      summaryPairs.forEach(function (pair) {
        var dt = document.createElement("dt");
        dt.textContent = pair[0];
        var dd = document.createElement("dd");
        dd.textContent = pair[1];
        dl.appendChild(dt);
        dl.appendChild(dd);
      });

      var nextLink = document.createElement("a");
      nextLink.href = focusRegion.value.indexOf("India") !== -1 ? "india-map.html" : "world-atlas.html";
      nextLink.className = "btn btn-sm btn-secondary";
      nextLink.style.marginTop = "1rem";
      nextLink.textContent = "Launch Recommended Map";

      outputBody.appendChild(intro);
      outputBody.appendChild(dl);
      outputBody.appendChild(nextLink);

      outputCard.style.display = "block";
      outputCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        var inputs = form.querySelectorAll("input, select, textarea");
        for (var m = 0; m < inputs.length; m++) {
          inputs[m].classList.remove("is-invalid", "is-valid");
          inputs[m].removeAttribute("aria-invalid");
        }
        var errs = form.querySelectorAll(".field-error");
        for (var n = 0; n < errs.length; n++) {
          errs[n].textContent = "";
        }
        charCountLabel.textContent = "0 / 300 characters";
        outputCard.style.display = "none";
      });
    }
  });
})();
