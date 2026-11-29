/* Fundación Átoma · v3 · interacciones del sitio */
(function () {
  var root = document.documentElement;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* nav: fondo más sólido al hacer scroll */
  var nav = document.querySelector('.nav');
  var onScroll = function () { nav.classList.toggle('scrolled', scrollY > 40); };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* modo claro / oscuro (por defecto sigue al sistema) */
  var tt = document.querySelector('.theme-toggle');
  if (tt) tt.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('atoma-theme', next); } catch (e) {}
  });

  /* menú móvil a pantalla completa */
  var burger = document.querySelector('.burger'), links = document.querySelector('.nav ul');
  if (burger && links) {
    var ov = document.createElement('div'); ov.className = 'mnav'; ov.setAttribute('aria-hidden', 'true');
    var ul = links.cloneNode(true);
    ul.querySelectorAll('a').forEach(function (a, i) {
      a.insertAdjacentHTML('afterbegin', '<small>0' + (i + 1) + '</small>');
      a.parentNode.style.transitionDelay = (0.05 + i * 0.05) + 's';
    });
    ov.appendChild(ul);
    var donate = document.querySelector('.nav .btn'); if (donate) ov.appendChild(donate.cloneNode(true));
    document.body.appendChild(ov);
    var set = function (open) { root.classList.toggle('menu-open', open); ov.setAttribute('aria-hidden', !open); burger.setAttribute('aria-expanded', open); };
    burger.addEventListener('click', function () { set(!root.classList.contains('menu-open')); });
    ov.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
    addEventListener('resize', function () { if (innerWidth > 920) set(false); });
  }

  /* divide un texto en palabras <span class="w"> (respeta los <span class="it">) */
  function splitWords(el, each) {
    (function walk(node, hl) {
      Array.from(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (t) {
            if (!t) return;
            if (/^\s+$/.test(t)) { frag.appendChild(document.createTextNode(t)); return; }
            var s = document.createElement('span'); s.className = 'w' + (hl ? ' hl' : ''); s.textContent = t;
            each && each(s); frag.appendChild(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') {
          walk(n, hl || n.classList.contains('it'));
        }
      });
    })(el, false);
  }

  /* titular de inicio: entrada palabra a palabra */
  document.querySelectorAll('.split').forEach(function (el) {
    var d = parseFloat(el.dataset.delay || 0), i = 0;
    splitWords(el, function (s) { s.style.animationDelay = (d + i++ * 0.075) + 's'; });
  });

  /* manifiesto: las palabras pasan de gris a blanco con el scroll */
  var fills = [];
  document.querySelectorAll('.fill').forEach(function (el) {
    var words = []; splitWords(el, function (s) { words.push(s); }); fills.push({ el: el, words: words });
  });
  if (fills.length) {
    var tick = function () {
      fills.forEach(function (f) {
        var r = f.el.getBoundingClientRect(), vh = innerHeight;
        var p = reduce ? 1 : Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
        var n = Math.round(p * f.words.length);
        f.words.forEach(function (w, i) { w.classList.toggle('on', i < n); });
      });
    };
    addEventListener('scroll', function () { requestAnimationFrame(tick); }, { passive: true });
    addEventListener('resize', tick); tick();
  }

  /* "todas" cambia de fuente, como las distintas mujeres */
  var mo = document.querySelector('.morph');
  if (mo) {
    var F = [["'Kalam',cursive", 700, 'normal', '1.04em'], ["'Bodoni Moda',serif", 500, 'italic', '1.04em'], ["'Mali',cursive", 600, 'normal', '1em'], ["'Gloock',serif", 400, 'normal', '1em'], ["'Balsamiq Sans',cursive", 700, 'italic', '1em'], ["'Playfair Display',serif", 600, 'italic', '1.02em'], ["'Pangolin',cursive", 400, 'normal', '1.04em'], ["'DM Serif Text',serif", 400, 'italic', '1em'], ["'Atma',cursive", 600, 'normal', '1.04em'], ["'Sora',sans-serif", 700, 'normal', '1em']];
    var k = 0, apply = function (f) { mo.style.fontFamily = f[0]; mo.style.fontWeight = f[1]; mo.style.fontStyle = f[2]; mo.style.fontSize = f[3]; };
    var loaded = document.fonts ? Promise.all(F.map(function (f) { return document.fonts.load(f[2] + ' ' + f[1] + ' 40px ' + f[0]).catch(function () {}); })) : Promise.resolve();
    Promise.all([loaded, new Promise(function (r) { setTimeout(r, 3600); })]).then(function () {
      setInterval(function () {
        mo.classList.add('swap');
        setTimeout(function () { k = (k + 1) % F.length; apply(F[k]); mo.classList.remove('swap'); }, 260);
      }, 1700);
    });
  }

  /* aparición al hacer scroll + contadores */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('in'); io.unobserve(e.target);
      e.target.querySelectorAll('.stat').forEach(function (s) { s.classList.add('in-view'); });
      e.target.querySelectorAll('[data-count]').forEach(function (c) {
        var n = +c.dataset.count, t0 = performance.now();
        (function f(t) {
          var p = reduce ? 1 : Math.min(1, (t - t0) / 1600), v = Math.round(n * (1 - Math.pow(1 - p, 4)));
          c.lastChild.textContent = v.toLocaleString('es-CO'); if (p < 1) requestAnimationFrame(f);
        })(t0);
      });
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(function (el) { el.style.transitionDelay = (el.dataset.d || 0) + 's'; io.observe(el); });

  /* tarjetas con foco de luz bajo el cursor */
  document.querySelectorAll('.card').forEach(function (c) {
    c.addEventListener('pointermove', function (e) {
      var r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  /* video de intro: si el teléfono bloquea el autoplay (ahorro de batería), se cambia a la animación webp */
  var v = document.querySelector('.intro-video');
  if (v) {
    v.muted = true; v.defaultMuted = true; v.controls = false;
    var swapped = false, toAnim = function () {
      if (swapped) return; swapped = true;
      var im = new Image(); im.alt = ''; im.setAttribute('aria-hidden', 'true'); im.className = 'intro-video';
      im.onload = function () { v.replaceWith(im); }; im.src = '/assets/video/intro-anim.webp';
    };
    var p = v.play(); if (p && p.catch) p.catch(toAnim);
    setTimeout(function () { if (v.paused && !swapped) toAnim(); }, 2500);
    document.addEventListener('visibilitychange', function () { if (!document.hidden && !swapped) v.play().catch(function () {}); });
  }

  /* calculadora RTE */
  var amt = document.getElementById('amt'), out = document.getElementById('out');
  if (amt) {
    var up = function () {
      var n = parseInt(amt.value.replace(/\D/g, '')) || 0;
      amt.value = n ? n.toLocaleString('es-CO') : '';
      out.innerHTML = 'Descuentas <b>$' + Math.round(n * 0.25).toLocaleString('es-CO') + '</b> de tu impuesto de renta';
    };
    amt.addEventListener('input', up); up();
  }


  /* legales: el índice resalta la sección que se está viendo */
  var toc = document.querySelectorAll('.toc a[href^="#"]');
  if (toc.length) {
    var links = {}, cur;
    toc.forEach(function (a) { links[decodeURIComponent(a.getAttribute('href').slice(1))] = a; });
    var mark = function (id) { if (cur) cur.classList.remove('active'); cur = links[id]; if (cur) cur.classList.add('active'); };
    var spy = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) mark(e.target.id); }); }, { rootMargin: '-120px 0px -60% 0px' });
    Object.keys(links).forEach(function (id) { var el = document.getElementById(id); if (el) spy.observe(el); });
  }
})();
