/* Kumar & Swamy Architects — progressive enhancement.
   The site is fully readable without JS; this adds nav state,
   scroll-reveal, the mobile menu, and the projects filter. */
(function () {
  'use strict';

  // ---- Nav: solid background after scroll + mobile toggle ----
  var nav = document.querySelector('.ks-nav');
  if (nav) {
    var onScroll = function () { nav.classList.toggle('is-scrolled', window.scrollY > 20); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    var toggle = nav.querySelector('.ks-nav__toggle');
    if (toggle) {
      toggle.addEventListener('click', function () {
        var open = nav.classList.toggle('is-open');
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        document.body.style.overflow = open ? 'hidden' : '';
      });
      nav.querySelectorAll('.ks-nav__links a').forEach(function (a) {
        a.addEventListener('click', function () {
          nav.classList.remove('is-open'); document.body.style.overflow = '';
        });
      });
    }
  }

  // ---- Drawing-sheet header: mobile menu ----
  var jzHead = document.querySelector('.jz-head');
  if (jzHead) {
    var jzToggle = jzHead.querySelector('.jz-head__toggle');
    if (jzToggle) {
      var jzClose = function () {
        jzHead.classList.remove('is-open');
        jzToggle.setAttribute('aria-expanded', 'false');
      };
      jzToggle.addEventListener('click', function () {
        var open = jzHead.classList.toggle('is-open');
        jzToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      jzHead.querySelectorAll('.jz-head__nav a').forEach(function (a) {
        a.addEventListener('click', jzClose);
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') jzClose();
      });
    }
  }

  // ---- Scroll reveal ----
  var reveals = document.querySelectorAll('.ks-reveal');
  if (reveals.length && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  // ---- Projects filter ----
  var filters = document.querySelectorAll('.projects__filter');
  if (filters.length) {
    var cards = document.querySelectorAll('.projects__card');
    var count = document.querySelector('.projects__count');
    var apply = function (cat) {
      var shown = 0;
      cards.forEach(function (c) {
        var match = cat === 'All' || c.getAttribute('data-category') === cat;
        c.style.display = match ? '' : 'none';
        if (match) shown++;
      });
      if (count) count.textContent = String(shown).padStart(2, '0') + ' / ' + String(cards.length).padStart(2, '0');
    };
    filters.forEach(function (btn) {
      btn.addEventListener('click', function () {
        filters.forEach(function (b) { b.classList.toggle('is-active', b === btn); });
        apply(btn.getAttribute('data-filter'));
      });
    });
  }

  // ---- Seamless looping horizontal carousels (Selected works + Practices) ----
  function setupLoopCarousel(track, prevBtn, nextBtn) {
    if (!track || track.children.length <= 1) return;
    var originals = Array.prototype.slice.call(track.children);

    // Clone one full set before and after so scrolling wraps seamlessly.
    originals.slice().reverse().forEach(function (c) {
      var cl = c.cloneNode(true); cl.setAttribute('aria-hidden', 'true'); cl.tabIndex = -1;
      track.insertBefore(cl, track.firstChild);
    });
    var appended = originals.map(function (c) {
      var cl = c.cloneNode(true); cl.setAttribute('aria-hidden', 'true'); cl.tabIndex = -1;
      track.appendChild(cl); return cl;
    });

    var setWidth = 1;
    var padL = parseFloat(getComputedStyle(track).paddingLeft) || 0;
    var center = function () {
      setWidth = appended[0].offsetLeft - originals[0].offsetLeft;
      track.scrollLeft = originals[0].offsetLeft - padL; // == setWidth: park on the real set
    };
    var normalize = function () {
      if (setWidth < 2) return;
      if (track.scrollLeft >= setWidth * 2) track.scrollLeft -= setWidth;
      else if (track.scrollLeft < setWidth) track.scrollLeft += setWidth;
    };
    var step = function () {
      var gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      var unit = originals[0] ? originals[0].getBoundingClientRect().width + gap : Math.round(track.clientWidth * 0.4);
      var s = Math.max(280, Math.round(unit * 2)); // advance ~2 cards per press
      return setWidth > 2 ? Math.min(s, Math.round(setWidth * 0.9)) : s;
    };

    if (prevBtn) prevBtn.addEventListener('click', function () { normalize(); track.scrollBy({ left: -step(), behavior: 'smooth' }); });
    if (nextBtn) nextBtn.addEventListener('click', function () { normalize(); track.scrollBy({ left: step(), behavior: 'smooth' }); });

    // Re-park onto the real set once a scroll settles (seamless because clones are identical).
    var settle;
    track.addEventListener('scroll', function () { clearTimeout(settle); settle = setTimeout(normalize, 130); }, { passive: true });
    window.addEventListener('resize', center);
    center();
    window.addEventListener('load', center);
  }

  setupLoopCarousel(
    document.querySelector('.home-c__scroll-track'),
    document.querySelector('.home-c__scroll-arrow.is-prev'),
    document.querySelector('.home-c__scroll-arrow.is-next')
  );

  // ---- The Journal zine (/blog + /post) ----
  if (document.body.classList.contains('jz')) {
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Ball full stop — replay the hop on click.
    var ball = document.querySelector('.jz-ball');
    if (ball) {
      ball.addEventListener('click', function () {
        if (reduce) return;
        ball.style.animation = 'none';
        void ball.offsetWidth;               // force reflow so the animation restarts
        ball.style.animation = 'jz-hop .8s cubic-bezier(.3,.7,.4,1) both';
      });
    }

    // Content scrolls inside .jz-scroll (the sheet frame stays put), so animate
    // that container's scrollTop with an ease-in-out-quad — reliable under reduced-motion.
    var scroller = document.querySelector('.jz-scroll');
    function scrollBoxTo(target, dur) {
      if (!scroller) return;
      target = Math.max(0, Math.min(target, scroller.scrollHeight - scroller.clientHeight));
      if (reduce) { scroller.scrollTop = target; return; }
      var start = scroller.scrollTop, dist = target - start, t0 = 0;
      function step(now) {
        if (!t0) t0 = now;
        var k = Math.min(1, (now - t0) / dur);
        var e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        scroller.scrollTop = start + dist * e;
        if (k < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }

    // Random sheet — jump to a random plate (excluding the last pick) and flash it.
    var plates = Array.prototype.slice.call(document.querySelectorAll('.jz-feature, .jz-plate'));
    var randomBtn = document.querySelector('.jz-random');
    var lastPlate = null, flashTimer;
    if (randomBtn && plates.length && scroller) {
      randomBtn.addEventListener('click', function () {
        var pool = plates.filter(function (p) { return p !== lastPlate; });
        var pick = pool[Math.floor(Math.random() * pool.length)];
        lastPlate = pick;
        var top = pick.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop - 24;
        scrollBoxTo(top, 480);
        plates.forEach(function (p) { p.style.boxShadow = ''; });
        pick.style.transition = 'box-shadow .2s';
        pick.style.boxShadow = '8px 8px 0 #F2B705';
        clearTimeout(flashTimer);
        flashTimer = setTimeout(function () { pick.style.boxShadow = ''; }, 2200);
      });
    }

    // Plotting transition — play the plotter sweep, then follow the link.
    var overlay = document.querySelector('.jz-plot');
    var label = overlay && overlay.querySelector('.jz-plot__label');
    if (overlay) {
      plates.forEach(function (a) {
        a.addEventListener('click', function (e) {
          if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
          var href = a.getAttribute('href');
          if (!href) return;
          e.preventDefault();
          if (reduce) { window.location.href = href; return; }
          if (label) label.textContent = 'Plotting sheet ' + (a.getAttribute('data-sheet') || '') + ' …';
          overlay.classList.add('is-on');
          setTimeout(function () { window.location.href = href; }, 900);
        });
      });
    }

    // Parallax — two layers move at their own pace as the sheet scrolls: the
    // blueprint grid drifts behind the content, and each photo slides a little
    // inside its plate frame (the frame is a window onto a slightly larger image).
    // Uses the `translate`/`scale` properties so CSS hover transforms still compose.
    var gridEl = document.querySelector('.jz-grid');
    if (scroller && !reduce && window.CSS && CSS.supports && CSS.supports('translate', '0 1px')) {
      var plxImgs = Array.prototype.slice.call(document.querySelectorAll(
        '.jz-photoplate img, .jz-plate-img img, .jz-feature__img img, ' +
        '.jz-work__img:not(.jz-work__img--sq) img, .jz-article__hero:not(.jz-article__hero--full) img'
      ));
      var plxSeen = [], plxTick = false;
      plxImgs.forEach(function (img) {
        img.classList.add('jz-plx');
        // travel each way as a share of frame height; CSS scales the image to cover it
        // (1.12 everywhere, 1.26 for the big plates on the home page)
        img._plx = document.body.classList.contains('jz-home') && img.closest('.jz-photoplate--wide') ? 0.13 : 0.06;
      });
      // Depth layers (home pin-up): each [data-plx] element moves at its own speed.
      // It sits exactly where the CSS put it when it is level with the middle of the
      // sheet; + speeds lag behind the scroll (far away), − speeds run ahead (close).
      var plxLayers = Array.prototype.slice.call(scroller.querySelectorAll('[data-plx]'));
      // Hero layers (home): [data-plx-top] elements start where the CSS put them and
      // shift by scrollTop × speed: + holds an element back, − sends it up ahead.
      var plxTops = Array.prototype.slice.call(scroller.querySelectorAll('[data-plx-top]'));
      // Sideways pan (home section drawing): drawn wider than its frame, it slides
      // from its left end to its right end over the time the hero takes to scroll away.
      // [data-plx-fade="N"] fades out over the first N px of scroll, so the wordmark
      // and intro are gone before they tangle with the see-through line drawing.
      var plxFades = Array.prototype.slice.call(scroller.querySelectorAll('[data-plx-fade]'));
      var plxPans = Array.prototype.slice.call(scroller.querySelectorAll('[data-plx-pan]'));
      plxPans.forEach(function (el) { el.classList.add('is-pan'); });
      function plxDraw() {
        plxTick = false;
        if (gridEl) gridEl.style.setProperty('--jz-plx-grid', (-(scroller.scrollTop * 0.25) % 120) + 'px');
        var box = scroller.getBoundingClientRect(), mid = box.top + box.height / 2;
        for (var i = 0; i < plxSeen.length; i++) {
          var r = plxSeen[i].parentNode.getBoundingClientRect();
          if (!r.height) continue;
          var k = (r.top + r.height / 2 - mid) / ((box.height + r.height) / 2);
          k = Math.max(-1, Math.min(1, k));
          plxSeen[i].style.translate = '0 ' + (-k * plxSeen[i]._plx * r.height).toFixed(1) + 'px';
        }
        for (var f = 0; f < plxFades.length; f++) {
          var span = parseFloat(plxFades[f].getAttribute('data-plx-fade'));
          if (span) plxFades[f].style.opacity = Math.max(0, 1 - scroller.scrollTop / span).toFixed(2);
        }
        for (var q = 0; q < plxPans.length; q++) {
          var pan = plxPans[q], frame = pan.parentNode, stg = pan.closest('.jz-rise') || frame;
          var room = pan.offsetWidth - frame.clientWidth;
          var done = Math.max(0, Math.min(1, scroller.scrollTop / (stg.offsetTop + stg.offsetHeight - box.height * 0.35)));
          pan.style.translate = (-room * done).toFixed(1) + 'px 0';
        }
        var damp = box.width < 760 ? 0.6 : 1;      // gentler on phones, where the layers are closer together
        for (var t = 0; t < plxTops.length; t++) {
          var top = plxTops[t], host = top.offsetParent;
          if (host && scroller.scrollTop > host.offsetTop + host.offsetHeight + 200) continue;
          var shift = scroller.scrollTop * parseFloat(top.getAttribute('data-plx-top')) * damp;
          // [data-plx-slack]: never held back further than the room left under it (the stage's bottom padding)
          if (top.hasAttribute('data-plx-slack') && host) shift = Math.min(shift, parseFloat(getComputedStyle(host).paddingBottom) || 0);
          top.style.translate = '0 ' + shift.toFixed(1) + 'px';
        }
        for (var j = 0; j < plxLayers.length; j++) {
          var el = plxLayers[j], stage = el.offsetParent;
          if (!stage) continue;
          var sr = stage.getBoundingClientRect();
          if (sr.bottom < box.top - 200 || sr.top > box.bottom + 200) continue;
          var nat = sr.top + el.offsetTop + el.offsetHeight / 2;
          el.style.translate = '0 ' + (-(nat - mid) * parseFloat(el.getAttribute('data-plx')) * damp).toFixed(1) + 'px';
        }
      }
      function plxQueue() { if (!plxTick) { plxTick = true; requestAnimationFrame(plxDraw); } }
      if ('IntersectionObserver' in window) {
        var plxIO = new IntersectionObserver(function (entries) {
          entries.forEach(function (en) {
            var at = plxSeen.indexOf(en.target);
            if (en.isIntersecting && at < 0) plxSeen.push(en.target);
            else if (!en.isIntersecting && at >= 0) plxSeen.splice(at, 1);
          });
          plxQueue();
        }, { root: scroller, rootMargin: '80px 0px' });
        plxImgs.forEach(function (img) { plxIO.observe(img); });
      } else {
        plxSeen = plxImgs;
      }
      scroller.addEventListener('scroll', plxQueue, { passive: true });
      window.addEventListener('resize', plxQueue);
      plxQueue();
    }

    // Family timeline (/about): a horizontal band of year slides. The track scrolls
    // natively (swipe / trackpad / keyboard); the arrows and the year rail step it.
    // While it moves, [data-tlx] elements (year numeral, prints) slide sideways at
    // their own speed, so they separate in depth.
    var tl = document.querySelector('[data-tl]');
    if (tl) {
      var tlTrack = tl.querySelector('.jz-tl__track');
      var tlSlides = Array.prototype.slice.call(tl.querySelectorAll('.jz-tl__slide'));
      var tlTicks = Array.prototype.slice.call(tl.querySelectorAll('[data-tl-go]'));
      var tlPrev = tl.querySelector('[data-tl-prev]'), tlNext = tl.querySelector('[data-tl-next]');
      var tlArrows = tl.querySelector('.jz-tl__arrows');
      var tlLayers = reduce ? [] : Array.prototype.slice.call(tl.querySelectorAll('[data-tlx]'));
      var tlNow = -1, tlTick = false;
      if (tlArrows) tlArrows.hidden = false;
      var tlGo = function (i) {
        i = Math.max(0, Math.min(tlSlides.length - 1, i));
        tlTrack.scrollTo({ left: tlSlides[i].offsetLeft, behavior: reduce ? 'auto' : 'smooth' });
      };
      var tlDraw = function () {
        tlTick = false;
        var w = tlTrack.clientWidth || 1, x = tlTrack.scrollLeft;
        var now = Math.round(x / w);
        if (now !== tlNow) {
          tlNow = now;
          tlTicks.forEach(function (t, n) {
            t.classList.toggle('is-on', n === now);
            if (n === now) t.setAttribute('aria-current', 'step'); else t.removeAttribute('aria-current');
          });
          if (tlPrev) tlPrev.disabled = now <= 0;
          if (tlNext) tlNext.disabled = now >= tlSlides.length - 1;
        }
        for (var i = 0; i < tlLayers.length; i++) {
          var el = tlLayers[i], slide = el._tlSlide || (el._tlSlide = el.closest('.jz-tl__slide'));
          var off = slide.offsetLeft - x;
          if (Math.abs(off) > w * 1.5) continue;
          el.style.translate = (off * parseFloat(el.getAttribute('data-tlx'))).toFixed(1) + 'px 0';
        }
      };
      var tlQueue = function () { if (!tlTick) { tlTick = true; requestAnimationFrame(tlDraw); } };
      tlTrack.addEventListener('scroll', tlQueue, { passive: true });
      window.addEventListener('resize', tlQueue);
      if (tlPrev) tlPrev.addEventListener('click', function () { tlGo(tlNow - 1); });
      if (tlNext) tlNext.addEventListener('click', function () { tlGo(tlNow + 1); });
      tlTicks.forEach(function (t) {
        t.addEventListener('click', function (e) { e.preventDefault(); tlGo(parseInt(t.getAttribute('data-tl-go'), 10)); });
      });
      tlTrack.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') { e.preventDefault(); tlGo(tlNow + 1); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); tlGo(tlNow - 1); }
      });
      tlDraw();
    }

    // Arrow galleries ([data-gal]): a row of photos that scrolls natively; the arrows
    // step it one row-width at a time and grey out at either end.
    Array.prototype.forEach.call(document.querySelectorAll('[data-gal]'), function (gal) {
      var track = gal.querySelector('.jz-artrow__track');
      var prev = gal.querySelector('[data-gal-prev]'), next = gal.querySelector('[data-gal-next]');
      var arrows = gal.querySelector('.jz-artrow__arrows');
      if (!track || !prev || !next) return;
      var sync = function () {
        var max = track.scrollWidth - track.clientWidth;
        if (arrows) arrows.hidden = max <= 2;
        prev.disabled = track.scrollLeft <= 2;
        next.disabled = track.scrollLeft >= max - 2;
      };
      var step = function (dir) {
        var gap = parseFloat(getComputedStyle(track).columnGap) || 0;
        track.scrollBy({ left: dir * (track.clientWidth + gap), behavior: reduce ? 'auto' : 'smooth' });
      };
      prev.addEventListener('click', function () { step(-1); });
      next.addEventListener('click', function () { step(1); });
      track.addEventListener('scroll', sync, { passive: true });
      window.addEventListener('resize', sync);
      sync();
    });
  }

  // ---- "On the board\": rotate the featured project once per day ----
  // Static site, so the pick is made client-side, keyed to the UTC day count so
  // every visitor sees the same project on a given day. Falls back silently to the
  // server-rendered project if JS is off or the data is missing.
  var boardData = document.getElementById('jz-board-data');
  var board = document.getElementById('jz-board');
  if (boardData && board) {
    try {
      var pool = JSON.parse(boardData.textContent);
      if (pool && pool.length) {
        var p = pool[Math.floor(Date.now() / 86400000) % pool.length];
        var set = function (sel, txt) { var n = board.querySelector(sel); if (n) n.textContent = txt; };
        var href = 'projects/' + p.slug;
        var open = board.querySelector('[data-board="open"]');
        var plate = board.querySelector('[data-board="plate"]');
        if (open) open.setAttribute('href', href);
        if (plate) plate.setAttribute('href', href);
        var img = plate && plate.querySelector('img');
        if (img) { img.setAttribute('src', p.img); img.setAttribute('alt', p.alt); }
        set('[data-board="ref"]', p.ref);
        set('[data-board="ref2"]', 'Ref. ' + p.ref);
        set('[data-board="cat"]', p.category + ' · ' + p.location);
        set('[data-board="name"]', p.name);
        set('[data-board="loc"]', p.location);
        set('[data-board="year"]', p.year);
      }
    } catch (e) { /* keep the server-rendered default */ }
  }
  // Journal comments: a name + note box backed by a Firestore collection (REST).
  var cbox = document.querySelector('[data-comments]');
  if (cbox && window.fetch) {
    var capi = cbox.getAttribute('data-comments');
    var cform = cbox.querySelector('.jz-cform');
    var clist = cbox.querySelector('.jz-clist');
    var ccount = cbox.querySelector('.jz-clist__count');
    var cstatus = cbox.querySelector('.jz-cform__status');
    var cname = cform.querySelector('[name="name"]');
    var ctext = cform.querySelector('[name="text"]');
    var cbtn = cform.querySelector('button[type="submit"]');
    var ctotal = 0;
    var say = function (msg, state) { cstatus.textContent = msg; cstatus.setAttribute('data-state', state || ''); };
    var str = function (d, k) { return (d.fields && d.fields[k] && d.fields[k].stringValue) || ''; };
    var initials = function (n) { return n.split(/\s+/).filter(Boolean).map(function (w) { return w.charAt(0); }).slice(0, 2).join('').toUpperCase(); };
    var item = function (d) {
      var name = str(d, 'name'), text = str(d, 'text');
      var el = document.createElement('article'); el.className = 'jz-citem';
      var av = document.createElement('span'); av.className = 'jz-avatar'; av.setAttribute('aria-hidden', 'true');
      var ini = document.createElement('span'); ini.textContent = initials(name); av.appendChild(ini);
      var body = document.createElement('div');
      var meta = document.createElement('div'); meta.className = 'jz-citem__meta';
      var nm = document.createElement('span'); nm.className = 'jz-citem__name'; nm.textContent = name;
      var when = document.createElement('span');
      var t = new Date(d.createTime);
      when.textContent = isNaN(t) ? '' : t.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
      meta.appendChild(nm); meta.appendChild(when);
      var p = document.createElement('p'); p.className = 'jz-citem__text'; p.textContent = text;
      body.appendChild(meta); body.appendChild(p);
      el.appendChild(av); el.appendChild(body);
      return el;
    };
    var setCount = function () {
      ccount.hidden = !ctotal;
      ccount.textContent = 'Comments · ' + (ctotal < 10 ? '0' : '') + ctotal;
    };
    var empty = function (msg) {
      clist.textContent = '';
      var p = document.createElement('p'); p.className = 'jz-clist__empty'; p.textContent = msg; clist.appendChild(p);
    };
    var loadAll = function (token, acc, pages) {
      return fetch(capi + '?pageSize=300' + (token ? '&pageToken=' + encodeURIComponent(token) : ''))
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function (j) {
          acc = acc.concat(j.documents || []);
          return j.nextPageToken && pages < 5 ? loadAll(j.nextPageToken, acc, pages + 1) : acc;
        });
    };
    loadAll('', [], 0).then(function (docs) {
      docs = docs.filter(function (d) { return str(d, 'name') && str(d, 'text'); });
      docs.sort(function (a, b) { return a.createTime < b.createTime ? 1 : -1; });
      ctotal = docs.length; setCount();
      if (!ctotal) return empty('No comments yet. Be the first to leave a note.');
      clist.textContent = '';
      docs.forEach(function (d) { clist.appendChild(item(d)); });
    }).catch(function () { empty('Comments could not be loaded just now. Please try again later.'); });

    try { cname.value = localStorage.getItem('ks-comment-name') || ''; } catch (e) { /* storage unavailable */ }

    cform.addEventListener('submit', function (e) {
      e.preventDefault();
      if (cform.querySelector('[name="botcheck"]').checked) return;
      var name = cname.value.replace(/\s+/g, ' ').trim().slice(0, 60);
      var text = ctext.value.trim().slice(0, 2000);
      if (!name) { say('Please add your name.', 'error'); cname.focus(); return; }
      if (!text) { say('Please write a comment.', 'error'); ctext.focus(); return; }
      cbtn.disabled = true; say('Posting…', '');
      fetch(capi, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fields: { name: { stringValue: name }, text: { stringValue: text } } })
      }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function (d) {
          if (!ctotal) clist.textContent = '';
          clist.insertBefore(item(d), clist.firstChild);
          ctotal += 1; setCount();
          ctext.value = '';
          say('Thank you. Your comment is posted.', 'ok');
          try { localStorage.setItem('ks-comment-name', name); } catch (err) { /* storage unavailable */ }
          var key = cbox.getAttribute('data-notify');
          if (key) {
            fetch('https://api.web3forms.com/submit', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
              body: JSON.stringify({ access_key: key, subject: 'New journal comment — ' + cbox.getAttribute('data-post'), from_name: 'Kumar & Swamy Architects website', name: name, comment: text, page: location.origin + location.pathname })
            }).catch(function () { /* notification only */ });
          }
        })
        .catch(function () { say('Sorry, that did not go through. Please try again.', 'error'); })
        .then(function () { cbtn.disabled = false; });
    });
  }
})();
