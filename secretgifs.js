/* =============================================================
   FOR JANELLE — secretgifs.js
   secret.html only. While a secret message popup is open, pops
   GIFs at random places on the screen. Stops when it closes.
   ============================================================= */

(function initSecretGifs() {

  /* ---- EDIT THESE ------------------------------------------- */

  var GIFS = [
    'images/secretgif1.gif',
    'images/secretgif2.gif',
    'images/secretgif3.gif',
    'images/secretgif4.gif'
  ];

  var FIRST_DELAY = 5000;   /* wait after opening the popup (ms)       */
  var MIN_DELAY   = 8000;   /* shortest wait between pops (ms)         */
  var MAX_DELAY   = 14000;  /* longest wait between pops (ms)          */
  var STAY_MS     = 3000;   /* how long each gif stays (ms)            */
  var SIZE        = 'clamp(90px, 16vw, 150px)';

  /* ------------------------------------------------------------ */

  var modal = document.getElementById('secretModal');
  var box   = document.getElementById('secretModalBox');
  if (!modal || !box || !GIFS.length) return;

  /* inject the css */
  var style = document.createElement('style');
  style.textContent =
    '.secret-gif-pop {' +
      'position: absolute;' +
      'z-index: 2;' +
      'width: ' + SIZE + ';' +
      'height: auto;' +
      'pointer-events: none;' +
      'opacity: 0;' +
      'transform: scale(0.3) rotate(-8deg);' +
      'transition: opacity 0.35s ease, transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);' +
    '}' +
    '.secret-gif-pop.show {' +
      'opacity: 1;' +
      'transform: scale(1) rotate(var(--tilt, 0deg));' +
    '}';
  document.head.appendChild(style);

  /* preload */
  GIFS.forEach(function (src) {
    var img = new Image();
    img.onerror = function () {
      console.warn('[secretgifs] could not load: ' + src + ' (check the file name, extension and folder)');
    };
    img.src = src;
  });

  var active  = false;
  var timer   = null;
  var lastGif = -1;

  function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  /* random gif, never the same one twice in a row */
  function pickGif() {
    if (GIFS.length === 1) return 0;
    var i;
    do { i = randomInt(0, GIFS.length - 1); } while (i === lastGif);
    return i;
  }

  /* random spot on the screen, preferring places outside the message box */
  function place(img) {
    var vw   = window.innerWidth;
    var vh   = window.innerHeight;
    var size = img.getBoundingClientRect().width || 120;
    var b    = box.getBoundingClientRect();
    var pad  = 10;
    var x, y, hit, tries = 0;

    do {
      x = randomInt(0, Math.max(0, vw - size));
      y = randomInt(0, Math.max(0, vh - size));
      hit = x + size > b.left - pad && x < b.right + pad &&
            y + size > b.top  - pad && y < b.bottom + pad;
      tries++;
    } while (hit && tries < 25);

    /* (if nothing is free, e.g. on a small phone, it lands wherever it landed) */
    img.style.left = x + 'px';
    img.style.top  = y + 'px';
  }

  function pop() {
    if (!active) return;

    lastGif = pickGif();

    var img = document.createElement('img');
    img.className = 'secret-gif-pop';
    img.src = GIFS[lastGif];
    img.alt = '';
    img.setAttribute('aria-hidden', 'true');
    img.style.setProperty('--tilt', randomInt(-10, 10) + 'deg');

    modal.appendChild(img);
    place(img);

    requestAnimationFrame(function () {
      requestAnimationFrame(function () { img.classList.add('show'); });
    });

    setTimeout(function () {
      img.classList.remove('show');
      setTimeout(function () {
        if (img.parentNode) img.parentNode.removeChild(img);
      }, 600);
    }, STAY_MS);

    schedule(randomInt(MIN_DELAY, MAX_DELAY));
  }

  function schedule(ms) {
    clearTimeout(timer);
    timer = setTimeout(pop, ms);
  }

  function start() {
    active = true;
    schedule(FIRST_DELAY);
  }

  function stop() {
    active = false;
    clearTimeout(timer);
    modal.querySelectorAll('.secret-gif-pop').forEach(function (img) {
      img.parentNode.removeChild(img);
    });
  }

  /* watch the popup: start when it opens, stop when it closes */
  new MutationObserver(function () {
    var open = modal.classList.contains('open') && !modal.classList.contains('closing');
    if (open && !active) start();
    if (!open && active) stop();
  }).observe(modal, { attributes: true, attributeFilter: ['class'] });

})();