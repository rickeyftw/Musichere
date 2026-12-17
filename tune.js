/* Scroll, title bar, and list motion. Runs after the app script. */
(function () {
  var R = document.documentElement;
  R.classList.add('tune18');

  // Keep decorative work light on constrained devices and when the user
  // explicitly asks the system to save data or reduce motion.
  var nav = navigator;
  var net = nav.connection || nav.mozConnection || nav.webkitConnection;
  var lowMemory = typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 4;
  var fewCores = typeof nav.hardwareConcurrency === 'number' && nav.hardwareConcurrency <= 4;
  var saveData = !!(net && net.saveData);
  var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  if (lowMemory || fewCores || saveData || reduceMotion || /iPhone|iPad|iPod/.test(navigator.userAgent || '')) R.classList.add('perf');
  var ua = navigator.userAgent || '';
  if (/iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) {
    R.classList.add('ios');
  }

  var main = document.getElementById('main');
  var hEl = null;
  var lim = null;
  var barOn = false;
  var raf = 0;
  var scrollT = 0;

  function measure() {
    hEl = main && main.querySelector('.hd h1');
    lim = hEl ? hEl.offsetTop + hEl.offsetHeight - 8 : null;
  }

  function paintBar() {
    raf = 0;
    var bar = document.getElementById('tbar7');
    if (!main || !bar) return;
    if (!hEl || !hEl.isConnected) measure();
    if (lim == null) {
      if (barOn) {
        bar.classList.remove('on');
        barOn = false;
      }
      return;
    }
    var p = (main.scrollTop - lim + 24) / 24;
    var next = p > (barOn ? 0.35 : 0.65);
    if (next !== barOn) {
      barOn = next;
      bar.classList.toggle('on', next);
    }
    if (hEl && hEl.style.transform) hEl.style.transform = '';
  }

  function onScroll() {
    if (!R.classList.contains('scrolling')) R.classList.add('scrolling');
    clearTimeout(scrollT);
    scrollT = setTimeout(function () {
      R.classList.remove('scrolling');
    }, 140);
    if (!raf) raf = requestAnimationFrame(paintBar);
  }

  if (main && typeof window.tbScroll === 'function') {
    main.removeEventListener('scroll', window.tbScroll);
  }
  if (typeof window.tbScroll === 'function') {
    window.tbScroll = function () {
      if (!raf) raf = requestAnimationFrame(paintBar);
    };
  }
  if (main) {
    main.addEventListener('scroll', onScroll, { passive: true });
    new MutationObserver(function () {
      hEl = null;
      lim = null;
    }).observe(main, { childList: true });
  }
  addEventListener('resize', function () {
    hEl = null;
    lim = null;
  }, { passive: true });

  /* Queue rows settle themselves. FLIP on top of that is the jump. */
  if (typeof window.flip === 'function') {
    var flip0 = window.flip;
    window.flip = function (sel) {
      if (typeof sel === 'string' && (sel.indexOf('#modal .r.q') === 0 || (sel.indexOf('#lst') === 0 && document.querySelector('.vl9')))) return;
      if (R.classList.contains('scrolling')) return;
      return flip0.apply(this, arguments);
    };
  }

  /* Keep the spring durations. Shortening them is what made the app feel cheap.
     Only skip the work when the phone is backgrounded. */
  if (typeof window.A === 'function') {
    var A0 = window.A;
    window.A = function (el, kf, o) {
      o = o ? Object.assign({}, o) : {};
      if (document.hidden) o.d = 1;
      return A0.call(this, el, kf, o);
    };
  }

  /* Home "continue" bar was stuck until the next full redraw. */
  var heroRaf = 0;
  var heroP = -1;
  var heroAudio = null;
  document.addEventListener('timeupdate', function (e) {
    var t = e.target;
    if (!t || t.tagName !== 'AUDIO' || t.paused) return;
    // Coalesce frequent media events and always paint the most recent player.
    heroAudio = t;
    if (heroRaf) return;
    heroRaf = requestAnimationFrame(function () {
      heroRaf = 0;
      var audio = heroAudio;
      heroAudio = null;
      if (!audio || audio.paused) return;
      var bar = document.getElementById('hpi');
      if (!bar) {
        heroP = -1;
        return;
      }
      var d = audio.duration;
      if (!(d > 0)) return;
      var p = Math.min(1, audio.currentTime / d);
      if (Math.abs(p - heroP) < 0.004) return;
      heroP = p;
      bar.style.transform = 'scaleX(' + p.toFixed(3) + ')';
    });
  }, true);

  /* Row pitch is measured before webfonts settle, which overlaps songs. */
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      dispatchEvent(new Event('resize'));
    });
  }
})();
