/* =============================================================
   FOR JANELLE — gifpop.js
   Randomly pops a GIF out at one of your hardcoded spots on the
   page. The spots are part of the page, so they scroll with it.
   ============================================================= */

(function initGifPop() {

  /* ---- EDIT THESE ------------------------------------------- */

  /* your gif files (put them in the /images/ folder) */
  var GIFS = [
    'images/gif1.gif',
    'images/gif2.gif',
    'images/gif3.gif',
    'images/gif4.gif',
    'images/gif5.gif',
    'images/gif6.gif'
  ];

  /* hardcoded spots — positions are measured on the WHOLE page,
     not the screen:
       top  = distance from the top of the page ('30%' = 30% of the
              full page height, or use px like '1200px')
       left / right = distance from the left or right edge
     use top + one of left / right */
  var SPOTS = [
    { top: '10%', left: '4%'  },
    { top: '22%', right: '4%' },
    { top: '36%', left: '6%'  },
    { top: '50%', right: '5%' },
    { top: '64%', left: '4%'  },
    { top: '78%', right: '6%' },
    { top: '90%', left: '8%'  }
  ];

  var MIN_DELAY = 6000;    /* shortest wait before the next pop (ms) */
  var MAX_DELAY = 14000;   /* longest wait before the next pop (ms)  */
  var STAY_MS   = 3500;    /* how long the gif stays on screen (ms)  */
  var SIZE      = 'clamp(80px, 14vw, 140px)';

  /* ------------------------------------------------------------ */

  if (!GIFS.length || !SPOTS.length) return;

  /* inject the css so this one file is all you need */
  var style = document.createElement('style');
  style.textContent =
    '.gif-layer {' +
      'position: absolute;' +      /* scrolls with the page */
      'top: 0;' +
      'left: 0;' +
      'width: 100%;' +
      'overflow: hidden;' +
      'pointer-events: none;' +    /* never blocks clicks */
      'z-index: 100;' +
    '}' +
    '.gif-pop {' +
      'position: absolute;' +
      'width: ' + SIZE + ';' +
      'height: auto;' +
      'opacity: 0;' +
      'transform: scale(0.3) rotate(-8deg);' +
      'transition: opacity 0.35s ease, transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);' +
    '}' +
    '.gif-pop.show {' +
      'opacity: 1;' +
      'transform: scale(1) rotate(var(--tilt, 0deg));' +
    '}';
  document.head.appendChild(style);

  /* one layer that covers the whole page; gifs live inside it */
  var layer = document.createElement('div');
  layer.className = 'gif-layer';
  layer.setAttribute('aria-hidden', 'true');
  document.body.appendChild(layer);

  /* preload so the gif is ready the moment it pops */
  GIFS.forEach(function (src) {
    var img = new Image();
    img.src = src;
  });

  var lastSpot = -1;
  var lastGif  = -1;

  function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  /* pick a random item from a list of indexes, avoiding the last one */
  function pickFrom(list, last) {
    var options = list.filter(function (i) { return i !== last; });
    if (!options.length) options = list;
    return options[randomInt(0, options.length - 1)];
  }

  /* turn '30%' or '1200px' into pixels on the page */
  function toPx(value, total) {
    var n = parseFloat(value);
    return String(value).indexOf('%') > -1 ? (n / 100) * total : n;
  }

  function pageHeight() {
    return Math.max(
      document.documentElement.scrollHeight,
      document.body.scrollHeight
    );
  }

  /* which spots are on the screen right now? */
  function visibleSpots() {
    var h      = pageHeight();
    var top    = window.pageYOffset;
    var bottom = top + window.innerHeight;
    var list   = [];

    SPOTS.forEach(function (spot, i) {
      var y = toPx(spot.top, h);
      if (y > top + 20 && y < bottom - 120) list.push(i);
    });
    return list;
  }

  function pop() {
    /* skip if the tab is hidden or the secret popup is open */
    var modal = document.getElementById('secretModal');
    if (document.hidden || (modal && modal.classList.contains('open'))) {
      schedule();
      return;
    }

    /* only use spots the visitor can actually see */
    var spots = visibleSpots();
    if (!spots.length) {
      schedule();
      return;
    }

    /* make the layer exactly as tall as the page */
    layer.style.height = pageHeight() + 'px';

    lastSpot = pickFrom(spots, lastSpot);
    lastGif  = pickFrom(GIFS.map(function (_, i) { return i; }), lastGif);

    var spot = SPOTS[lastSpot];
    var img  = document.createElement('img');
    img.className = 'gif-pop';
    img.src = GIFS[lastGif];
    img.alt = '';
    img.style.setProperty('--tilt', randomInt(-8, 8) + 'deg');

    ['top', 'left', 'right'].forEach(function (side) {
      if (spot[side] !== undefined) img.style[side] = spot[side];
    });

    layer.appendChild(img);

    /* next frame -> trigger the pop-in transition */
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { img.classList.add('show'); });
    });

    /* hide, then remove from the page */
    setTimeout(function () {
      img.classList.remove('show');
      setTimeout(function () {
        if (img.parentNode) img.parentNode.removeChild(img);
        schedule();
      }, 600);
    }, STAY_MS);
  }

  function schedule() {
    setTimeout(pop, randomInt(MIN_DELAY, MAX_DELAY));
  }

  /* first pop starts a little after the page loads */
  schedule();

})();