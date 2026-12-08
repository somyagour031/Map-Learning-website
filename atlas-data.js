/* ==========================================================================
   GeoAtlas: Shared XML Loader & Geographic Projection Utility
   Reads data/geography-data.xml via fetch() when hosted over HTTP(S),
   with an automatic well-formed XML fallback when opened via file://.
   ========================================================================== */

(function (global) {
  "use strict";

  var FALLBACK_XML = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<geographyAtlas version="1.0" standard="ISO-19115-Learning">',
    '  <metadata>',
    '    <projectTitle>GeoAtlas - Geography Map Learning Website</projectTitle>',
    '    <studentName>Somya Gour</studentName>',
    '    <enrollmentNumber>BTTC26O1127</enrollmentNumber>',
    '    <serialNumber>47</serialNumber>',
    '    <topic>Static map images, geographical labels, location identification quizzes</topic>',
    '    <createdDate>2026-12-02</createdDate>',
    '  </metadata>',
    '  <regions>',
    '    <region id="REG-WORLD" scope="Global" mapImage="assets/maps/world-map.svg">',
    '      <regionName>World Physical &amp; Continents</regionName>',
    '      <description>Major continents, oceans, mountain ranges, and river systems across the globe.</description>',
    '      <landmarks>',
    '        <landmark id="W01" category="Continent" difficulty="Easy"><name>Asia</name><location>Eastern &amp; Northern Hemisphere</location><coordinates lat="44.0" lon="95.0">44.0° N, 95.0° E</coordinates><metric label="Area">44,579,000 sq km</metric><significance>World\'s largest and most populous continent, home to the Himalayas and Tibetan Plateau.</significance></landmark>',
    '        <landmark id="W02" category="Continent" difficulty="Easy"><name>Africa</name><location>Straddling the Equator &amp; Prime Meridian</location><coordinates lat="8.0" lon="22.0">8.0° N, 22.0° E</coordinates><metric label="Area">30,370,000 sq km</metric><significance>Second-largest continent; spans both tropics and contains the Sahara Desert and Nile Basin.</significance></landmark>',
    '        <landmark id="W03" category="Continent" difficulty="Easy"><name>North America</name><location>Northern &amp; Western Hemisphere</location><coordinates lat="47.0" lon="-102.0">47.0° N, 102.0° W</coordinates><metric label="Area">24,709,000 sq km</metric><significance>Includes the Rocky Mountains, Great Lakes, and the Mississippi-Missouri river system.</significance></landmark>',
    '        <landmark id="W04" category="Continent" difficulty="Easy"><name>South America</name><location>Southern &amp; Western Hemisphere</location><coordinates lat="-14.0" lon="-58.0">14.0° S, 58.0° W</coordinates><metric label="Area">17,840,000 sq km</metric><significance>Contains the Amazon Rainforest and the Andes, the longest continental mountain range.</significance></landmark>',
    '        <landmark id="W05" category="Continent" difficulty="Easy"><name>Europe</name><location>Northwestern Eurasia</location><coordinates lat="51.0" lon="15.0">51.0° N, 15.0° E</coordinates><metric label="Area">10,180,000 sq km</metric><significance>Peninsular continent bordered by the Arctic Ocean, Atlantic Ocean, and Mediterranean Sea.</significance></landmark>',
    '        <landmark id="W06" category="Continent" difficulty="Easy"><name>Australia</name><location>Southern &amp; Eastern Hemisphere</location><coordinates lat="-25.0" lon="134.0">25.0° S, 134.0° E</coordinates><metric label="Area">7,692,000 sq km</metric><significance>Smallest continent and island nation, bordered by the Great Barrier Reef along its northeast coast.</significance></landmark>',
    '        <landmark id="W07" category="Ocean" difficulty="Easy"><name>Pacific Ocean</name><location>Between Asia/Australia and the Americas</location><coordinates lat="5.0" lon="-155.0">5.0° N, 155.0° W</coordinates><metric label="Area">165,250,000 sq km</metric><significance>Earth\'s largest and deepest ocean, housing the Mariana Trench (Challenger Deep).</significance></landmark>',
    '        <landmark id="W08" category="Ocean" difficulty="Easy"><name>Atlantic Ocean</name><location>Between Americas and Europe/Africa</location><coordinates lat="18.0" lon="-38.0">18.0° N, 38.0° W</coordinates><metric label="Area">106,460,000 sq km</metric><significance>Second-largest ocean; shaped like an \'S\' and bisected by the Mid-Atlantic Ridge.</significance></landmark>',
    '        <landmark id="W09" category="Ocean" difficulty="Easy"><name>Indian Ocean</name><location>South of Asia, between Africa and Australia</location><coordinates lat="-16.0" lon="78.0">16.0° S, 78.0° E</coordinates><metric label="Area">70,560,000 sq km</metric><significance>Third-largest ocean, driven by seasonal monsoon wind reversals vital to South Asia.</significance></landmark>',
    '        <landmark id="W10" category="Mountain" difficulty="Medium"><name>Himalayas (Mt. Everest)</name><location>South-Central Asia</location><coordinates lat="28.0" lon="87.0">28.0° N, 87.0° E</coordinates><metric label="Peak Elevation">8,848.86 m</metric><significance>Highest mountain range on Earth, formed by collision of the Indian and Eurasian tectonic plates.</significance></landmark>',
    '        <landmark id="W11" category="Mountain" difficulty="Medium"><name>Andes Mountains</name><location>Western South America</location><coordinates lat="-18.0" lon="-69.0">18.0° S, 69.0° W</coordinates><metric label="Length">7,000 km</metric><significance>Longest continental mountain range in the world, stretching along seven South American nations.</significance></landmark>',
    '        <landmark id="W12" category="River" difficulty="Medium"><name>Nile River</name><location>Northeastern Africa</location><coordinates lat="22.0" lon="32.0">22.0° N, 32.0° E</coordinates><metric label="Length">6,650 km</metric><significance>Flows northward through eleven countries into the Mediterranean Sea via a fertile delta.</significance></landmark>',
    '        <landmark id="W13" category="River" difficulty="Medium"><name>Amazon River</name><location>Northern South America</location><coordinates lat="-3.0" lon="-60.0">3.0° S, 60.0° W</coordinates><metric label="Discharge">209,000 cu m/s</metric><significance>Largest river by water discharge, draining the expansive Amazon Basin into the Atlantic Ocean.</significance></landmark>',
    '      </landmarks>',
    '    </region>',
    '    <region id="REG-INDIA" scope="National" mapImage="assets/maps/india-map.svg">',
    '      <regionName>India Physical &amp; Key Locations</regionName>',
    '      <description>Physiographic divisions, mountain peaks, river systems, and strategic coastal/urban landmarks of India.</description>',
    '      <landmarks>',
    '        <landmark id="IN01" category="Mountain" difficulty="Medium"><name>Karakoram &amp; Ladakh Range</name><location>Ladakh, Northern India</location><coordinates lat="34.5" lon="77.5">34.5° N, 77.5° E</coordinates><metric label="Avg Elevation">5,500+ m</metric><significance>High-altitude trans-Himalayan region hosting the Siachen Glacier and Pangong Tso.</significance></landmark>',
    '        <landmark id="IN02" category="Desert" difficulty="Easy"><name>Thar Desert (Great Indian Desert)</name><location>Western Rajasthan</location><coordinates lat="27.0" lon="71.0">27.0° N, 71.0° E</coordinates><metric label="Area">200,000 sq km</metric><significance>Arid sand-dune region forming a natural boundary along northwestern India.</significance></landmark>',
    '        <landmark id="IN03" category="River" difficulty="Easy"><name>Ganga River Basin</name><location>Uttarakhand to West Bengal</location><coordinates lat="25.4" lon="82.5">25.4° N, 82.5° E</coordinates><metric label="Length">2,525 km</metric><significance>India\'s longest river, supporting the densely populated and fertile Indo-Gangetic Plain.</significance></landmark>',
    '        <landmark id="IN04" category="River" difficulty="Medium"><name>Brahmaputra Valley</name><location>Arunachal Pradesh &amp; Assam</location><coordinates lat="26.2" lon="91.7">26.2° N, 91.7° E</coordinates><metric label="India Length">916 km</metric><significance>Braided Himalayan river forming Majuli, one of the world\'s largest river islands.</significance></landmark>',
    '        <landmark id="IN05" category="Plateau" difficulty="Easy"><name>Deccan Plateau</name><location>Peninsular India</location><coordinates lat="18.0" lon="77.0">18.0° N, 77.0° E</coordinates><metric label="Avg Elevation">600 m</metric><significance>Triangular volcanic basalt plateau bounded by the Western and Eastern Ghats.</significance></landmark>',
    '        <landmark id="IN06" category="Mountain" difficulty="Medium"><name>Western Ghats (Sahyadri)</name><location>Western Coast of India</location><coordinates lat="14.5" lon="74.8">14.5° N, 74.8° E</coordinates><metric label="Length">1,600 km</metric><significance>UNESCO World Heritage biodiversity hotspot intercepting southwest monsoon winds.</significance></landmark>',
    '        <landmark id="IN07" category="Coastal" difficulty="Easy"><name>Kanyakumari (Cape Comorin)</name><location>Tamil Nadu, Southernmost Mainland</location><coordinates lat="8.08" lon="77.55">8.08° N, 77.55° E</coordinates><metric label="Confluence">3 Seas</metric><significance>Southern tip of mainland India where the Arabian Sea, Bay of Bengal, and Indian Ocean meet.</significance></landmark>',
    '        <landmark id="IN08" category="Islands" difficulty="Medium"><name>Andaman &amp; Nicobar Islands</name><location>Southeastern Bay of Bengal</location><coordinates lat="11.7" lon="92.7">11.7° N, 92.7° E</coordinates><metric label="Islands">572 Islands</metric><significance>Archipelago containing Barren Island (India\'s only active volcano) and Indira Point.</significance></landmark>',
    '      </landmarks>',
    '    </region>',
    '  </regions>',
    '</geographyAtlas>'
  ].join("\n");

  function parseXmlString(xmlText) {
    var parser = new DOMParser();
    var doc = parser.parseFromString(xmlText, "application/xml");
    var parserError = doc.querySelector("parsererror");
    if (parserError) {
      return { ok: false, doc: null, error: parserError.textContent.trim() };
    }
    return { ok: true, doc: doc, error: null };
  }

  function loadAtlasXml() {
    if (window.location.protocol === "file:") {
      var localParsed = parseXmlString(FALLBACK_XML);
      return Promise.resolve({
        doc: localParsed.doc,
        rawXml: FALLBACK_XML,
        source: "Embedded XML Mirror (file:// mode)"
      });
    }

    return fetch("data/geography-data.xml")
      .then(function (response) {
        if (!response.ok) {
          throw new Error("HTTP " + response.status);
        }
        return response.text();
      })
      .then(function (rawText) {
        var parsed = parseXmlString(rawText);
        if (!parsed.ok) {
          throw new Error(parsed.error);
        }
        return {
          doc: parsed.doc,
          rawXml: rawText,
          source: "data/geography-data.xml (Live Fetch)"
        };
      })
      .catch(function () {
        var fallbackParsed = parseXmlString(FALLBACK_XML);
        return {
          doc: fallbackParsed.doc,
          rawXml: FALLBACK_XML,
          source: "Embedded XML Mirror (Fallback)"
        };
      });
  }

  function projectToPercent(regionId, lat, lon) {
    if (regionId === "REG-INDIA") {
      return {
        xPct: ((lon - 66) / 33) * 100,
        yPct: ((38 - lat) / 33) * 100
      };
    }
    return {
      xPct: ((lon + 180) / 360) * 100,
      yPct: ((85 - lat) / 150) * 100
    };
  }

  function extractLandmarks(xmlDoc, targetRegionId) {
    var results = [];
    var regions = xmlDoc.getElementsByTagName("region");

    for (var i = 0; i < regions.length; i++) {
      var regionEl = regions[i];
      var regId = regionEl.getAttribute("id");
      if (targetRegionId && targetRegionId !== "ALL" && regId !== targetRegionId) {
        continue;
      }

      var landmarkEls = regionEl.getElementsByTagName("landmark");
      for (var j = 0; j < landmarkEls.length; j++) {
        var lm = landmarkEls[j];
        var coordEl = lm.getElementsByTagName("coordinates")[0];
        var metricEl = lm.getElementsByTagName("metric")[0];
        var lat = parseFloat(coordEl.getAttribute("lat"));
        var lon = parseFloat(coordEl.getAttribute("lon"));
        var projected = projectToPercent(regId, lat, lon);

        results.push({
          regionId: regId,
          id: lm.getAttribute("id"),
          category: lm.getAttribute("category"),
          difficulty: lm.getAttribute("difficulty"),
          name: lm.getElementsByTagName("name")[0].textContent.trim(),
          location: lm.getElementsByTagName("location")[0].textContent.trim(),
          coordText: coordEl.textContent.trim(),
          lat: lat,
          lon: lon,
          xPct: projected.xPct,
          yPct: projected.yPct,
          metricLabel: metricEl.getAttribute("label"),
          metricValue: metricEl.textContent.trim(),
          significance: lm.getElementsByTagName("significance")[0].textContent.trim()
        });
      }
    }

    return results;
  }

  global.GeoAtlasData = {
    loadAtlasXml: loadAtlasXml,
    parseXmlString: parseXmlString,
    extractLandmarks: extractLandmarks
  };
})(window);
