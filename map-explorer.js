/* ==========================================================================
   GeoAtlas: Interactive Map Explorer (World & India Static Maps)
   - Dynamic Pin Rendering over Static SVG Maps
   - Geographical Label Visibility Toggle (Blank Study Mode)
   - Category Filter + Live Search + Inspector Sidebar DOM Updates
   ========================================================================== */

(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    var mapPageType = document.body.getAttribute("data-map-page");
    if (!mapPageType || !window.GeoAtlasData) {
      return;
    }

    var regionId = mapPageType === "india" ? "REG-INDIA" : "REG-WORLD";
    var mapFrame = document.getElementById("mapFrame");
    var pinsLayer = document.getElementById("mapPinsLayer");
    var tableBody = document.getElementById("mapTableBody");
    var inspector = document.getElementById("landmarkInspector");
    var filterGroup = document.getElementById("categoryFilters");
    var toggleLabelsBtn = document.getElementById("toggleLabelsBtn");
    var searchInput = document.getElementById("mapSearchInput");
    var searchForm = document.getElementById("mapSearchForm");
    var visibleCountLabel = document.getElementById("visibleCountLabel");

    var allLandmarks = [];
    var activeCategory = "All";
    var searchTerm = "";
    var labelsVisible = true;
    var selectedId = null;

    if (searchForm) {
      searchForm.addEventListener("submit", function (event) {
        event.preventDefault();
      });
    }

    function getBadgeClass(category) {
      return "badge badge-" + category.toLowerCase();
    }

    function matchesFilters(item) {
      var categoryOk = true;
      if (activeCategory !== "All") {
        if (activeCategory === "Coastal") {
          categoryOk = item.category === "Coastal" || item.category === "Islands";
        } else {
          categoryOk = item.category === activeCategory;
        }
      }
      var queryOk =
        !searchTerm ||
        item.name.toLowerCase().indexOf(searchTerm) !== -1 ||
        item.location.toLowerCase().indexOf(searchTerm) !== -1 ||
        item.category.toLowerCase().indexOf(searchTerm) !== -1;

      return categoryOk && queryOk;
    }

    function selectLandmark(landmark) {
      selectedId = landmark.id;

      // Highlight active pin
      var pinEls = pinsLayer.querySelectorAll(".map-pin");
      for (var i = 0; i < pinEls.length; i++) {
        pinEls[i].classList.toggle("is-selected", pinEls[i].getAttribute("data-id") === landmark.id);
      }

      // Highlight matching table row
      var rowEls = tableBody.querySelectorAll("tr");
      for (var j = 0; j < rowEls.length; j++) {
        rowEls[j].classList.toggle("is-highlighted", rowEls[j].getAttribute("data-id") === landmark.id);
      }

      // Populate inspector sidebar safely via DOM APIs
      inspector.innerHTML = "";

      var badge = document.createElement("span");
      badge.className = getBadgeClass(landmark.category);
      badge.textContent = landmark.category + " • " + landmark.id;

      var title = document.createElement("h3");
      title.style.marginTop = "0.55rem";
      title.textContent = landmark.name;

      var desc = document.createElement("p");
      desc.textContent = landmark.significance;

      var detailsList = document.createElement("dl");
      detailsList.className = "definition-list";

      var fields = [
        ["Location", landmark.location],
        ["Coordinates", landmark.coordText],
        [landmark.metricLabel, landmark.metricValue],
        ["Quiz Difficulty", landmark.difficulty]
      ];

      fields.forEach(function (pair) {
        var dt = document.createElement("dt");
        dt.textContent = pair[0];
        var dd = document.createElement("dd");
        dd.textContent = pair[1];
        detailsList.appendChild(dt);
        detailsList.appendChild(dd);
      });

      inspector.appendChild(badge);
      inspector.appendChild(title);
      inspector.appendChild(desc);
      inspector.appendChild(detailsList);
    }

    function render() {
      var filtered = allLandmarks.filter(matchesFilters);
      pinsLayer.innerHTML = "";
      tableBody.innerHTML = "";

      allLandmarks.forEach(function (item) {
        var isVisible = matchesFilters(item);

        // Pin button over static map image
        var pinBtn = document.createElement("button");
        pinBtn.type = "button";
        pinBtn.className = "map-pin" + (isVisible ? "" : " is-hidden") + (selectedId === item.id ? " is-selected" : "");
        pinBtn.style.left = item.xPct.toFixed(2) + "%";
        pinBtn.style.top = item.yPct.toFixed(2) + "%";
        pinBtn.setAttribute("data-id", item.id);
        pinBtn.setAttribute("data-category", item.category);
        pinBtn.setAttribute("aria-label", item.name + " (" + item.category + ")");

        var dot = document.createElement("span");
        dot.className = "pin-dot";
        dot.setAttribute("aria-hidden", "true");

        var label = document.createElement("span");
        label.className = "pin-label";
        label.textContent = item.name;

        pinBtn.appendChild(dot);
        pinBtn.appendChild(label);
        pinBtn.addEventListener("click", function () {
          selectLandmark(item);
        });
        pinsLayer.appendChild(pinBtn);
      });

      if (filtered.length === 0) {
        var emptyRow = document.createElement("tr");
        var emptyCell = document.createElement("td");
        emptyCell.colSpan = 6;
        emptyCell.textContent = "No landmarks match your current filter or search query.";
        emptyRow.appendChild(emptyCell);
        tableBody.appendChild(emptyRow);
      } else {
        filtered.forEach(function (item) {
          var tr = document.createElement("tr");
          tr.setAttribute("data-id", item.id);
          tr.style.cursor = "pointer";
          if (selectedId === item.id) {
            tr.classList.add("is-highlighted");
          }

          var tdId = document.createElement("td");
          tdId.textContent = item.id;

          var tdName = document.createElement("td");
          var strong = document.createElement("strong");
          strong.textContent = item.name;
          tdName.appendChild(strong);

          var tdCat = document.createElement("td");
          var badge = document.createElement("span");
          badge.className = getBadgeClass(item.category);
          badge.textContent = item.category;
          tdCat.appendChild(badge);

          var tdCoord = document.createElement("td");
          tdCoord.textContent = item.coordText;

          var tdMetric = document.createElement("td");
          tdMetric.textContent = item.metricLabel + ": " + item.metricValue;

          var tdSig = document.createElement("td");
          tdSig.textContent = item.significance;

          tr.appendChild(tdId);
          tr.appendChild(tdName);
          tr.appendChild(tdCat);
          tr.appendChild(tdCoord);
          tr.appendChild(tdMetric);
          tr.appendChild(tdSig);

          tr.addEventListener("click", function () {
            selectLandmark(item);
            mapFrame.scrollIntoView({ behavior: "smooth", block: "nearest" });
          });

          tableBody.appendChild(tr);
        });
      }

      if (visibleCountLabel) {
        visibleCountLabel.textContent = "Showing " + filtered.length + " of " + allLandmarks.length + " landmarks";
      }
    }

    if (filterGroup) {
      filterGroup.addEventListener("click", function (event) {
        var btn = event.target.closest("button[data-filter]");
        if (!btn) {
          return;
        }
        activeCategory = btn.getAttribute("data-filter");
        var allBtns = filterGroup.querySelectorAll("button[data-filter]");
        for (var i = 0; i < allBtns.length; i++) {
          allBtns[i].classList.toggle("is-active", allBtns[i] === btn);
        }
        render();
      });
    }

    if (toggleLabelsBtn) {
      toggleLabelsBtn.addEventListener("click", function () {
        labelsVisible = !labelsVisible;
        mapFrame.classList.toggle("labels-hidden", !labelsVisible);
        toggleLabelsBtn.setAttribute("aria-pressed", String(labelsVisible));
        toggleLabelsBtn.textContent = labelsVisible ? "Hide Labels (Blank Study)" : "Show Geographical Labels";
      });
    }

    if (searchInput) {
      searchInput.addEventListener("input", function () {
        searchTerm = searchInput.value.trim().toLowerCase();
        render();
      });
    }

    window.GeoAtlasData.loadAtlasXml().then(function (result) {
      allLandmarks = window.GeoAtlasData.extractLandmarks(result.doc, regionId);
      render();
      if (allLandmarks.length > 0) {
        selectLandmark(allLandmarks[0]);
      }
    });
  });
})();
