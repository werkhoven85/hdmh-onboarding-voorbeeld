/* ==========================================================================
   Pre-boardingpagina Humanitas DMH – interactie
   --------------------------------------------------------------------------
   Dit script doet vier dingen:
     1. Links naar AFAS openen in het hele venster (niet binnen het iFrame)
     2. Aftelklok naar de eerste werkdag (datum kiest de bezoeker zelf)
     3. Checklist met voortgangsbalk (vinkjes blijven bewaard in de browser)
     4. De hoogte van de pagina doorgeven aan OutSite, zodat er geen
        tweede scrollbalk in het iFrame komt

   Geen externe bibliotheken nodig. Alles werkt ook als localStorage
   geblokkeerd is (dan worden datum en vinkjes alleen niet onthouden).
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     Instellingen – pas hier aan
     ------------------------------------------------------------------------ */
  var SETTINGS = {
    // Pagina in AFAS OutSite waar de nieuwe medewerker zijn gegevens ziet
    afasUrl: 'https://www.werkenbijhumanitasdmh.nl/mijn-sollicitaties-prs/overzicht',

    // Tijdstip waarop de aftelklok op de startdag op nul komt (24-uursklok)
    startHour: 9,

    // Sleutels waaronder de browser de gegevens onthoudt
    storageKeyStartDate: 'hdmh-preboarding-startdatum',
    storageKeyChecklist: 'hdmh-preboarding-checklist'
  };


  /* ------------------------------------------------------------------------
     Hulpfuncties voor opslaan in de browser (faalt stil als het niet mag)
     ------------------------------------------------------------------------ */
  function readStorage(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }
  function writeStorage(key, value) {
    try { window.localStorage.setItem(key, value); } catch (e) { /* niet erg */ }
  }


  /* ------------------------------------------------------------------------
     1. Links naar AFAS
     Elke link met data-afas-link krijgt de URL uit SETTINGS en opent in het
     bovenliggende venster (target="_top"), dus buiten het iFrame.
     ------------------------------------------------------------------------ */
  document.querySelectorAll('[data-afas-link]').forEach(function (link) {
    link.href = SETTINGS.afasUrl;
    link.target = '_top';
  });


  /* ------------------------------------------------------------------------
     2. Aftelklok
     ------------------------------------------------------------------------ */
  var picker    = document.querySelector('[data-countdown-picker]');
  var countdown = document.querySelector('[data-countdown]');
  var dateInput = document.getElementById('startdate');
  var startDate = null;
  var timer     = null;

  function updateCountdown() {
    var msLeft = startDate - new Date();
    var started = msLeft <= 0;

    // Na de startdatum: klok verbergen en "Je bent gestart!" tonen
    countdown.querySelector('.countdown').hidden = started;
    countdown.querySelector('[data-countdown-done]').hidden = !started;
    if (started) {
      clearInterval(timer);
      return;
    }
    var days    = Math.floor(msLeft / 86400000);
    var hours   = Math.floor((msLeft % 86400000) / 3600000);
    var minutes = Math.floor((msLeft % 3600000) / 60000);

    countdown.querySelector('[data-countdown-days]').textContent    = days;
    countdown.querySelector('[data-countdown-hours]').textContent   = hours;
    countdown.querySelector('[data-countdown-minutes]').textContent = minutes;
  }

  // Toon de klok voor een datum als "2027-01-04", of de datumkiezer als er geen geldige datum is
  function showCountdownFor(isoDate) {
    var parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate || '');
    if (!parts) {
      picker.hidden = false;
      countdown.hidden = true;
      return;
    }
    startDate = new Date(+parts[1], +parts[2] - 1, +parts[3], SETTINGS.startHour, 0, 0);
    picker.hidden = true;
    countdown.hidden = false;
    updateCountdown();
    clearInterval(timer);
    timer = setInterval(updateCountdown, 30000);  // elke 30 seconden bijwerken
  }

  if (picker && countdown && dateInput) {
    dateInput.addEventListener('change', function () {
      writeStorage(SETTINGS.storageKeyStartDate, dateInput.value);
      showCountdownFor(dateInput.value);
    });

    countdown.querySelector('[data-countdown-reset]').addEventListener('click', function () {
      dateInput.value = readStorage(SETTINGS.storageKeyStartDate) || '';
      picker.hidden = false;
      countdown.hidden = true;
      dateInput.focus();
    });

    showCountdownFor(readStorage(SETTINGS.storageKeyStartDate));
  }


  /* ------------------------------------------------------------------------
     3. Checklist
     Elk vinkvakje heeft een vast id; de status wordt per id bewaard.
     ------------------------------------------------------------------------ */
  var checklist = document.querySelector('[data-checklist]');

  if (checklist) {
    var boxes = checklist.querySelectorAll('input[type="checkbox"]');
    var saved = {};
    try { saved = JSON.parse(readStorage(SETTINGS.storageKeyChecklist) || '{}') || {}; } catch (e) { saved = {}; }

    function updateProgress() {
      var done = 0;
      boxes.forEach(function (box) {
        box.closest('.check').classList.toggle('is-done', box.checked);
        if (box.checked) done++;
      });
      checklist.querySelector('[data-checklist-count]').textContent = done + ' van ' + boxes.length;
      checklist.querySelector('[data-checklist-bar]').style.width = (done / boxes.length * 100) + '%';
    }

    boxes.forEach(function (box) {
      box.checked = !!saved[box.id];
      box.addEventListener('change', function () {
        saved[box.id] = box.checked;
        writeStorage(SETTINGS.storageKeyChecklist, JSON.stringify(saved));
        updateProgress();
      });
    });

    updateProgress();
  }


  /* ------------------------------------------------------------------------
     4. Hoogte doorgeven aan OutSite
     a) AFAS voegt bij een integratiepagina zonder sleutels ?dataurl=... toe
        aan de URL. Daarmee is het "sizing-script" van AFAS op te vragen; we
        laden elk .js-adres uit dat antwoord. Het exacte formaat staat niet
        in de AFAS-documentatie: controleer dit in de echte OutSite.
     b) Daarnaast sturen we de hoogte zelf via postMessage naar het
        bovenliggende venster (bericht: { type: 'hdmh-onboarding-height', height }).
     ------------------------------------------------------------------------ */
  var dataUrl = new URLSearchParams(window.location.search).get('dataurl');
  if (dataUrl && window.fetch) {
    fetch(dataUrl, { credentials: 'include' })
      .then(function (response) { return response.text(); })
      .then(function (text) {
        (text.match(/https?:\/\/[^"'\s]+?\.js[^"'\s]*/g) || []).forEach(function (src) {
          var script = document.createElement('script');
          script.src = src;
          script.async = true;
          document.head.appendChild(script);
        });
      })
      .catch(function () { /* geen sizing-script beschikbaar */ });
  }

  var lastHeight = 0;
  function sendHeight() {
    if (window.parent === window) return;               // niet in een iFrame
    var height = Math.ceil(document.documentElement.scrollHeight);
    if (height === lastHeight) return;
    lastHeight = height;
    window.parent.postMessage({ type: 'hdmh-onboarding-height', height: height }, '*');
  }

  if (window.ResizeObserver) new ResizeObserver(sendHeight).observe(document.body);
  document.querySelectorAll('details').forEach(function (d) { d.addEventListener('toggle', sendHeight); });
  window.addEventListener('load', sendHeight);
  sendHeight();
})();
