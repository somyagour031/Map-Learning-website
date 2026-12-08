/* ==========================================================================
   GeoAtlas: Location Identification Quiz Engine
   - Supports World & India Static Maps
   - Mode 1: Pin-Click Identification (click the matching pin on the map)
   - Mode 2: Multiple-Choice Pin Highlight (identify the pulsing map pin)
   - Live Timer, Streak, Coordinate Hint, LocalStorage Best Score, Review Table
   ========================================================================== */

(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    var configForm = document.getElementById("quizConfigForm");
    if (!configForm || !window.GeoAtlasData) {
      return;
    }

    var regionSelect = document.getElementById("quizRegionSelect");
    var modeSelect = document.getElementById("quizModeSelect");
    var mapImage = document.getElementById("quizMapImage");
    var pinsLayer = document.getElementById("quizPinsLayer");
    var modeBadge = document.getElementById("quizModeBadge");
    var promptHeading = document.getElementById("quizPromptHeading");
    var hintText = document.getElementById("quizHintText");
    var optionsContainer = document.getElementById("quizOptionsContainer");
    var feedbackBanner = document.getElementById("quizFeedback");
    var hintBtn = document.getElementById("quizHintBtn");
    var nextBtn = document.getElementById("nextQuestionBtn");
    var progressText = document.getElementById("quizProgressText");
    var progressBar = document.getElementById("quizProgressBar");
    var scoreText = document.getElementById("quizScoreText");
    var streakText = document.getElementById("quizStreakText");
    var timerText = document.getElementById("quizTimerText");
    var bestText = document.getElementById("quizBestText");
    var summarySection = document.getElementById("quizSummarySection");
    var summaryMessage = document.getElementById("quizSummaryMessage");
    var reviewBody = document.getElementById("quizReviewBody");
    var retakeBtn = document.getElementById("retakeQuizBtn");

    var xmlDoc = null;
    var pool = [];
    var questions = [];
    var currentIndex = 0;
    var score = 0;
    var streak = 0;
    var usedHint = false;
    var answered = false;
    var secondsElapsed = 0;
    var timerInterval = null;
    var history = [];

    function shuffle(arr) {
      var copy = arr.slice();
      for (var i = copy.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var temp = copy[i];
        copy[i] = copy[j];
        copy[j] = temp;
      }
      return copy;
    }

    function formatTime(sec) {
      var mins = Math.floor(sec / 60);
      var rem = sec % 60;
      return (mins < 10 ? "0" : "") + mins + ":" + (rem < 10 ? "0" : "") + rem;
    }

    function getBestKey() {
      return "geoatlas_best_" + regionSelect.value;
    }

    function updateBestDisplay() {
      var best = 0;
      try {
        best = parseInt(localStorage.getItem(getBestKey()) || "0", 10);
      } catch (e) {
        best = 0;
      }
      bestText.textContent = best + "%";
    }

    function startTimer() {
      if (timerInterval) {
        clearInterval(timerInterval);
      }
      secondsElapsed = 0;
      timerText.textContent = "00:00";
      timerInterval = setInterval(function () {
        secondsElapsed += 1;
        timerText.textContent = formatTime(secondsElapsed);
      }, 1000);
    }

    function renderPinsForQuestion(target) {
      pinsLayer.innerHTML = "";
      var mode = modeSelect.value;

      pool.forEach(function (item, idx) {
        var pin = document.createElement("button");
        pin.type = "button";
        pin.className = "map-pin";
        pin.style.left = item.xPct.toFixed(2) + "%";
        pin.style.top = item.yPct.toFixed(2) + "%";
        pin.setAttribute("data-id", item.id);
        pin.setAttribute("data-category", item.category);
        pin.setAttribute("aria-label", "Map Pin " + (idx + 1));

        if (mode === "multiple-choice" && item.id === target.id) {
          pin.classList.add("is-quiz-target");
        }

        var dot = document.createElement("span");
        dot.className = "pin-dot";
        dot.textContent = mode === "pin-click" ? String(idx + 1) : (item.id === target.id ? "?" : "");

        var label = document.createElement("span");
        label.className = "pin-label";
        label.textContent = item.name;

        pin.appendChild(dot);
        pin.appendChild(label);

        if (mode === "pin-click") {
          pin.addEventListener("click", function () {
            handleAnswer(item.id, item.name, pin);
          });
        }

        pinsLayer.appendChild(pin);
      });
    }

    function buildMultipleChoiceOptions(target) {
      optionsContainer.innerHTML = "";
      var distractors = shuffle(
        pool.filter(function (item) {
          return item.id !== target.id;
        })
      ).slice(0, 3);

      var choices = shuffle([target].concat(distractors));
      choices.forEach(function (choice) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "quiz-option-btn";
        btn.textContent = choice.name + " (" + choice.category + ")";
        btn.setAttribute("data-id", choice.id);
        btn.addEventListener("click", function () {
          handleAnswer(choice.id, choice.name, null, btn);
        });
        optionsContainer.appendChild(btn);
      });
    }

    function renderQuestion() {
      if (currentIndex >= questions.length) {
        finishQuiz();
        return;
      }

      answered = false;
      usedHint = false;
      feedbackBanner.style.display = "none";
      feedbackBanner.className = "feedback-banner";
      nextBtn.style.display = "none";
      hintBtn.disabled = false;

      var target = questions[currentIndex];
      var mode = modeSelect.value;

      progressText.textContent = (currentIndex + 1) + " / " + questions.length;
      progressBar.style.width = ((currentIndex / questions.length) * 100).toFixed(0) + "%";

      renderPinsForQuestion(target);

      if (mode === "pin-click") {
        modeBadge.textContent = "Pin-Click Identification";
        promptHeading.textContent = "Locate: " + target.name;
        hintText.textContent = "Category: " + target.category + " — Click the numbered pin on the static map.";
        optionsContainer.innerHTML = "";
      } else {
        modeBadge.textContent = "Multiple-Choice Pin Highlight";
        promptHeading.textContent = "Identify the pulsing (?) pin on the map";
        hintText.textContent = "Clue: " + target.location;
        buildMultipleChoiceOptions(target);
      }
    }

    function handleAnswer(selectedId, selectedName, clickedPin, clickedOptionBtn) {
      if (answered) {
        return;
      }
      answered = true;
      hintBtn.disabled = true;

      var target = questions[currentIndex];
      var isCorrect = selectedId === target.id;

      if (isCorrect) {
        score += 10;
        streak = usedHint ? streak : streak + 1;
        scoreText.textContent = String(score);
        streakText.textContent = String(streak);
      } else {
        streak = 0;
        streakText.textContent = "0";
      }

      // Visual state on pins
      var allPins = pinsLayer.querySelectorAll(".map-pin");
      for (var i = 0; i < allPins.length; i++) {
        var pid = allPins[i].getAttribute("data-id");
        allPins[i].classList.remove("is-quiz-target");
        if (pid === target.id) {
          allPins[i].classList.add("is-quiz-correct");
        } else if (clickedPin && allPins[i] === clickedPin && !isCorrect) {
          allPins[i].classList.add("is-quiz-wrong");
        }
      }

      // Visual state on multiple-choice options
      if (modeSelect.value === "multiple-choice") {
        var optionBtns = optionsContainer.querySelectorAll(".quiz-option-btn");
        for (var j = 0; j < optionBtns.length; j++) {
          optionBtns[j].disabled = true;
          if (optionBtns[j].getAttribute("data-id") === target.id) {
            optionBtns[j].classList.add("correct");
          } else if (clickedOptionBtn && optionBtns[j] === clickedOptionBtn && !isCorrect) {
            optionBtns[j].classList.add("wrong");
          }
        }
      }

      feedbackBanner.style.display = "block";
      feedbackBanner.className = "feedback-banner " + (isCorrect ? "is-success" : "is-error");
      feedbackBanner.innerHTML = "";

      var strong = document.createElement("strong");
      strong.textContent = isCorrect
        ? "Correct! " + target.name
        : "Incorrect. You chose " + selectedName + "; the correct answer is " + target.name + ".";

      var detail = document.createElement("p");
      detail.style.margin = "0.25rem 0 0";
      detail.textContent = target.significance + " (" + target.coordText + ")";

      feedbackBanner.appendChild(strong);
      feedbackBanner.appendChild(detail);

      history.push({
        index: currentIndex + 1,
        target: target.name,
        category: target.category,
        chosen: selectedName,
        isCorrect: isCorrect,
        coord: target.coordText
      });

      nextBtn.textContent = currentIndex + 1 >= questions.length ? "Finish Quiz" : "Next Question";
      nextBtn.style.display = "inline-flex";
    }

    function finishQuiz() {
      if (timerInterval) {
        clearInterval(timerInterval);
      }
      progressBar.style.width = "100%";

      var maxScore = questions.length * 10;
      var pct = Math.round((score / maxScore) * 100);

      try {
        var prevBest = parseInt(localStorage.getItem(getBestKey()) || "0", 10);
        if (pct > prevBest) {
          localStorage.setItem(getBestKey(), String(pct));
        }
      } catch (e) {
        // Ignore storage error
      }
      updateBestDisplay();

      summarySection.style.display = "block";
      summaryMessage.textContent =
        "You scored " + score + " / " + maxScore + " (" + pct + "%) in " + formatTime(secondsElapsed) + ".";

      reviewBody.innerHTML = "";
      history.forEach(function (entry) {
        var tr = document.createElement("tr");

        var c1 = document.createElement("td");
        c1.textContent = String(entry.index);
        var c2 = document.createElement("td");
        c2.textContent = entry.target;
        var c3 = document.createElement("td");
        c3.textContent = entry.category;
        var c4 = document.createElement("td");
        c4.textContent = entry.chosen;
        var c5 = document.createElement("td");
        var badge = document.createElement("span");
        badge.className = "badge " + (entry.isCorrect ? "badge-continent" : "badge-mountain");
        badge.textContent = entry.isCorrect ? "Correct" : "Missed";
        c5.appendChild(badge);
        var c6 = document.createElement("td");
        c6.textContent = entry.coord;

        tr.appendChild(c1);
        tr.appendChild(c2);
        tr.appendChild(c3);
        tr.appendChild(c4);
        tr.appendChild(c5);
        tr.appendChild(c6);
        reviewBody.appendChild(tr);
      });

      summarySection.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    function startQuiz() {
      if (!xmlDoc) {
        return;
      }

      var isIndia = regionSelect.value === "india";
      var targetRegionId = isIndia ? "REG-INDIA" : "REG-WORLD";
      mapImage.src = isIndia ? "assets/maps/india-map.svg" : "assets/maps/world-map.svg";
      mapImage.alt = isIndia ? "Static India quiz map" : "Static World quiz map";

      pool = window.GeoAtlasData.extractLandmarks(xmlDoc, targetRegionId);
      var count = isIndia ? Math.min(8, pool.length) : Math.min(10, pool.length);
      questions = shuffle(pool).slice(0, count);

      currentIndex = 0;
      score = 0;
      streak = 0;
      history = [];
      scoreText.textContent = "0";
      streakText.textContent = "0";
      summarySection.style.display = "none";

      updateBestDisplay();
      startTimer();
      renderQuestion();
    }

    configForm.addEventListener("submit", function (event) {
      event.preventDefault();
      startQuiz();
    });

    if (hintBtn) {
      hintBtn.addEventListener("click", function () {
        if (answered || currentIndex >= questions.length) {
          return;
        }
        usedHint = true;
        var target = questions[currentIndex];
        hintText.textContent =
          "Coordinate Hint: " + target.coordText + " (" + target.location + ")";
        hintBtn.disabled = true;
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        currentIndex += 1;
        renderQuestion();
      });
    }

    if (retakeBtn) {
      retakeBtn.addEventListener("click", function () {
        startQuiz();
      });
    }

    window.GeoAtlasData.loadAtlasXml().then(function (result) {
      xmlDoc = result.doc;
      startQuiz();
    });
  });
})();
