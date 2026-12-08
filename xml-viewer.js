/* ==========================================================================
   GeoAtlas: XML Structure Demonstrator & Well-Formedness Validator
   - Parses data/geography-data.xml via DOMParser
   - Renders raw XML source & interactive DOM hierarchy tree
   - Populates dynamic landmark table from XML elements
   - Provides live well-formed vs. malformed XML validation tester
   ========================================================================== */

(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    var rawSourceEl = document.getElementById("xmlRawSource");
    var treeViewEl = document.getElementById("xmlTreeView");
    var tableBodyEl = document.getElementById("xmlTableBody");
    var statusBannerEl = document.getElementById("xmlValidationBanner");
    var statusHeadingEl = document.getElementById("xmlStatusHeading");
    var statusDetailEl = document.getElementById("xmlStatusDetail");
    var nodeCountBadgeEl = document.getElementById("xmlNodeCountBadge");
    var regionFilterEl = document.getElementById("xmlRegionFilter");

    var customXmlInput = document.getElementById("customXmlInput");
    var validateCustomBtn = document.getElementById("validateCustomXmlBtn");
    var loadValidBtn = document.getElementById("loadSampleValidXml");
    var loadBrokenBtn = document.getElementById("loadSampleBrokenXml");
    var customResultEl = document.getElementById("customXmlResult");

    if (!rawSourceEl || !window.GeoAtlasData) {
      return;
    }

    var SAMPLE_VALID_XML = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<landmark id="DEMO01" category="Mountain">',
      '  <name>Mount Kilimanjaro</name>',
      '  <location>Tanzania, East Africa</location>',
      '  <coordinates lat="-3.07" lon="37.35">3.07° S, 37.35° E</coordinates>',
      '  <metric label="Elevation">5,895 m</metric>',
      '</landmark>'
    ].join("\n");

    var SAMPLE_MALFORMED_XML = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<landmark id="ERR01" category="River">',
      '  <name>Indus River</name>',
      '  <location>Ladakh &amp; Sindh',
      '  <!-- Missing closing </location> tag and mismatched root -->',
      '</landmarks>'
    ].join("\n");

    var loadedDoc = null;

    function countElements(node) {
      var count = node.nodeType === 1 ? 1 : 0;
      for (var i = 0; i < node.childNodes.length; i++) {
        count += countElements(node.childNodes[i]);
      }
      return count;
    }

    function buildTreeNode(element) {
      var li = document.createElement("li");

      var openTag = document.createElement("span");
      openTag.className = "xml-tag";
      openTag.textContent = "<" + element.tagName;
      li.appendChild(openTag);

      for (var i = 0; i < element.attributes.length; i++) {
        var attr = element.attributes[i];
        var attrSpan = document.createElement("span");
        attrSpan.className = "xml-attr";
        attrSpan.textContent = " " + attr.name + '="' + attr.value + '"';
        li.appendChild(attrSpan);
      }

      var closeBracket = document.createElement("span");
      closeBracket.className = "xml-tag";
      closeBracket.textContent = ">";
      li.appendChild(closeBracket);

      var childElements = [];
      for (var j = 0; j < element.childNodes.length; j++) {
        if (element.childNodes[j].nodeType === 1) {
          childElements.push(element.childNodes[j]);
        }
      }

      if (childElements.length === 0) {
        var valSpan = document.createElement("span");
        valSpan.className = "xml-val";
        valSpan.textContent = element.textContent.trim();
        li.appendChild(valSpan);
      } else {
        var ul = document.createElement("ul");
        childElements.forEach(function (child) {
          ul.appendChild(buildTreeNode(child));
        });
        li.appendChild(ul);
      }

      var endTag = document.createElement("span");
      endTag.className = "xml-tag";
      endTag.textContent = "</" + element.tagName + ">";
      li.appendChild(endTag);

      return li;
    }

    function renderXmlTable(regionFilter) {
      if (!loadedDoc) {
        return;
      }
      var items = window.GeoAtlasData.extractLandmarks(loadedDoc, regionFilter);
      tableBodyEl.innerHTML = "";

      items.forEach(function (item) {
        var tr = document.createElement("tr");

        var cells = [
          item.regionId,
          item.id,
          item.name,
          item.category,
          item.difficulty,
          item.coordText,
          item.metricLabel + ": " + item.metricValue
        ];

        cells.forEach(function (text) {
          var td = document.createElement("td");
          td.textContent = text;
          tr.appendChild(td);
        });

        tableBodyEl.appendChild(tr);
      });
    }

    function validateCustomXml() {
      var snippet = customXmlInput.value.trim();
      customResultEl.style.display = "block";

      if (!snippet) {
        customResultEl.className = "feedback-banner is-error";
        customResultEl.textContent = "Please enter an XML snippet to validate.";
        return;
      }

      var check = window.GeoAtlasData.parseXmlString(snippet);
      if (check.ok) {
        var total = countElements(check.doc.documentElement);
        customResultEl.className = "feedback-banner is-success";
        customResultEl.textContent =
          "Well-Formed XML Verified! Root element: <" +
          check.doc.documentElement.tagName +
          "> containing " +
          total +
          " properly nested XML elements with zero parser errors.";
      } else {
        customResultEl.className = "feedback-banner is-error";
        customResultEl.textContent = "Malformed XML Detected by DOMParser: " + check.error;
      }
    }

    if (regionFilterEl) {
      regionFilterEl.addEventListener("change", function () {
        renderXmlTable(regionFilterEl.value);
      });
    }

    if (customXmlInput) {
      customXmlInput.value = SAMPLE_VALID_XML;
    }

    if (loadValidBtn) {
      loadValidBtn.addEventListener("click", function () {
        customXmlInput.value = SAMPLE_VALID_XML;
        validateCustomXml();
      });
    }

    if (loadBrokenBtn) {
      loadBrokenBtn.addEventListener("click", function () {
        customXmlInput.value = SAMPLE_MALFORMED_XML;
        validateCustomXml();
      });
    }

    if (validateCustomBtn) {
      validateCustomBtn.addEventListener("click", validateCustomXml);
    }

    window.GeoAtlasData.loadAtlasXml().then(function (result) {
      loadedDoc = result.doc;
      rawSourceEl.textContent = result.rawXml;

      var root = loadedDoc.documentElement;
      var nodeTotal = countElements(root);
      nodeCountBadgeEl.textContent = nodeTotal + " XML Elements";

      statusBannerEl.className = "feedback-banner is-success";
      statusHeadingEl.textContent = "Well-Formed XML Verified (<" + root.tagName + ">)";
      statusDetailEl.textContent =
        "Source: " +
        result.source +
        " • Passed XML 1.0 DOMParser well-formedness check with " +
        nodeTotal +
        " nested elements and 0 syntax errors.";

      var rootList = document.createElement("ul");
      rootList.style.margin = "0";
      rootList.style.paddingLeft = "0";
      rootList.style.borderLeft = "none";
      rootList.appendChild(buildTreeNode(root));
      treeViewEl.innerHTML = "";
      treeViewEl.appendChild(rootList);

      renderXmlTable("ALL");
    });
  });
})();
