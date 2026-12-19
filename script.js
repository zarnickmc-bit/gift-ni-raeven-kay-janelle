/* =============================================================
   FOR JANELLE — script.js
   ============================================================= */


/* ---- HERO ENTRANCE ----------------------------------------- */
(function initHeroEntrance() {
  var heroEls = document.querySelectorAll('.fade-up');

  function triggerHero() {
    requestAnimationFrame(function () {
      heroEls.forEach(function (el) {
        el.classList.add('visible');
      });
    });
  }

  if (document.readyState === 'complete') {
    triggerHero();
  } else {
    window.addEventListener('load', triggerHero);
  }
})();


/* ---- LOCK PAGE UNTIL "OPEN YOUR GIFT" ---------------------- */
(function initGiftLock() {
  /* always start at the top, even after a refresh */
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);

  /* style.css uses this class to block scrolling and hide the music button */
  document.documentElement.classList.add('gift-locked');

  /* small message at the bottom of the screen */
  var note = document.createElement('div');
  note.style.cssText = [
    'position:fixed',
    'bottom:28px',
    'left:50%',
    'transform:translateX(-50%) translateY(20px)',
    'background:rgba(0,0,0,0.75)',
    'color:#fff',
    'font-size:13px',
    'padding:8px 18px',
    'border-radius:999px',
    'pointer-events:none',
    'opacity:0',
    'transition:opacity 0.25s ease, transform 0.25s ease',
    'z-index:9999',
    'white-space:nowrap'
  ].join(';');
  note.textContent = 'open gift mo muna beh!';
  document.body.appendChild(note);

  var noteTimer = null;

  function showNote() {
    clearTimeout(noteTimer);
    note.style.opacity   = '1';
    note.style.transform = 'translateX(-50%) translateY(0)';
    noteTimer = setTimeout(function () {
      note.style.opacity   = '0';
      note.style.transform = 'translateX(-50%) translateY(20px)';
    }, 1500);
  }

  /* nav links can't jump down the page while it is locked */
  document.querySelectorAll('.nav-links a, .mobile-link').forEach(function (link) {
    link.addEventListener('click', function (e) {
      if (document.documentElement.classList.contains('gift-locked')) {
        e.preventDefault();
        showNote();
      }
    });
  });
})();


/* ---- NAV: scroll + mobile menu ----------------------------- */
(function initNav() {
  var nav    = document.getElementById('main-nav');
  var toggle = document.querySelector('.nav-toggle');

  /* add .scrolled once page scrolls past nav height */
  window.addEventListener('scroll', function () {
    nav.classList.toggle('scrolled', window.scrollY > 50);
  }, { passive: true });

  /* mobile hamburger */
  if (toggle) {
    toggle.addEventListener('click', function () {
      nav.classList.toggle('menu-open');
      var expanded = nav.classList.contains('menu-open');
      toggle.setAttribute('aria-expanded', String(expanded));
    });
  }

  /* close mobile menu on any link tap */
  document.querySelectorAll('.mobile-link').forEach(function (link) {
    link.addEventListener('click', function () {
      nav.classList.remove('menu-open');
      if (toggle) toggle.setAttribute('aria-expanded', 'false');
    });
  });
})();


/* ---- NAV LOGO EASTER EGG ----------------------------------- */
(function initLogoEasterEgg() {
  var logo      = document.querySelector('.nav-logo');
  if (!logo) return;

  var clickCount  = 0;
  var resetTimer  = null;
  var REQUIRED    = 4;
  var TIMEOUT_MS  = 1500;
  var TARGET_PAGE = 'secret.html'; /* ← change this to whatever page you want */

  /* ---- tiny toast helper ------------------------------------ */
  var toast = (function () {
    var el = document.createElement('div');
    el.style.cssText = [
      'position:fixed',
      'bottom:28px',
      'left:50%',
      'transform:translateX(-50%) translateY(20px)',
      'background:rgba(0,0,0,0.75)',
      'color:#fff',
      'font-size:13px',
      'padding:8px 18px',
      'border-radius:999px',
      'pointer-events:none',
      'opacity:0',
      'transition:opacity 0.25s ease, transform 0.25s ease',
      'z-index:9999',
      'white-space:nowrap'
    ].join(';');
    document.body.appendChild(el);

    var hideTimer = null;

    return {
      show: function (msg) {
        clearTimeout(hideTimer);
        el.textContent   = msg;
        el.style.opacity = '1';
        el.style.transform = 'translateX(-50%) translateY(0)';
        hideTimer = setTimeout(function () {
          el.style.opacity   = '0';
          el.style.transform = 'translateX(-50%) translateY(20px)';
        }, 1200);
      }
    };
  })();

  /* ---- click handler ---------------------------------------- */
  logo.style.cursor = 'pointer';

  logo.addEventListener('click', function () {
    clearTimeout(resetTimer);
    clickCount++;

    var remaining = REQUIRED - clickCount;

    if (remaining > 0) {
      toast.show('You are ' + remaining + ' step' + (remaining === 1 ? '' : 's') + ' away from something...');
    } else {
      /* 4th click — go! */
      clickCount = 0;
      window.location.href = TARGET_PAGE;
      return;
    }

    /* reset counter if user stops clicking for TIMEOUT_MS */
    resetTimer = setTimeout(function () {
      clickCount = 0;
    }, TIMEOUT_MS);
  });
})();


/* ---- SECTION REVEAL ---------------------------------------- */
(function initReveal() {
  var sections = document.querySelectorAll('.reveal-section');

  if (!('IntersectionObserver' in window)) {
    sections.forEach(function (el) { el.classList.add('revealed'); });
    return;
  }

  var obs = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.07 });

  sections.forEach(function (el) { obs.observe(el); });
})();


/* ---- REASON CARD STAGGER ----------------------------------- */
(function initReasonStagger() {
  var cards = document.querySelectorAll('.reason-card');

  if (!('IntersectionObserver' in window)) {
    /* no observer support — leave cards fully visible */
    return;
  }

  /* mark cards for animation only after JS is running
     (avoids invisible cards if observer never fires) */
  cards.forEach(function (card, i) {
    card.classList.add('will-animate');
    /* stagger: 0 / 0.1 / 0.2 s per column position */
    card.style.animationDelay = ((i % 3) * 0.1) + 's';
  });

  var obs = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  cards.forEach(function (card) { obs.observe(card); });
})();


/* ---- OPEN GIFT button -------------------------------------- */
function openGift() {
  var letter = document.getElementById('letter');

  /* unlock scrolling and show the music button */
  document.documentElement.classList.remove('gift-locked');

  /* Attempt to start music on this interaction.
     updateMusicButton fires automatically via the 'play' event listener. */
  var music = document.getElementById('bgMusic');
  if (music && music.paused) {
    music.play().catch(function () {});
  }

  if (letter) {
    letter.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}


/* ---- REVEAL SURPRISE --------------------------------------- */
function revealSurprise() {
  var btn = document.getElementById('revealBtn');
  var msg = document.getElementById('surpriseMessage');
  if (!btn || !msg) return;

  btn.style.transition    = 'opacity 0.35s ease';
  btn.style.opacity       = '0';
  btn.style.pointerEvents = 'none';

  setTimeout(function () {
    btn.style.display = 'none';
    msg.classList.add('visible');
  }, 380);
}


/* ---- MUSIC PLAYER ------------------------------------------ */
(function initMusicPlayer() {
  var music  = document.getElementById('bgMusic');
  var toggle = document.getElementById('musicToggle');
  var icon   = document.getElementById('musicIcon');
  var label  = document.getElementById('musicLabel');

  /* Bail if any required element is missing */
  if (!music || !toggle || !icon || !label) return;

  /* Set volume once; loop is already set via the HTML attribute */
  music.volume = 0.5;

  /* ---- Update button to reflect actual audio state ---------- */
  function updateMusicButton() {
    if (music.paused) {
      icon.textContent  = '▶';
      label.textContent = 'Play music';
      toggle.setAttribute('aria-label', 'Play music');
    } else {
      icon.textContent  = '⏸';
      label.textContent = 'Pause music';
      toggle.setAttribute('aria-label', 'Pause music');
    }
  }

  /* Keep button in sync whenever audio state changes */
  music.addEventListener('play',  updateMusicButton);
  music.addEventListener('pause', updateMusicButton);

  /* Set correct initial button state before any playback */
  updateMusicButton();

  /* ---- Manual toggle ---------------------------------------- */
  toggle.addEventListener('click', function () {
    if (music.paused) {
      music.play().catch(function () {});
    } else {
      music.pause();
    }
  });

  /* Music starts only when the visitor clicks "Open Your Gift".
     openGift() calls music.play(), which fires the 'play' event
     above and updates the button automatically. */

})();
