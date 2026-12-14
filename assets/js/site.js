/* Oluwatosin David-Sat — shared behaviour for every page */
(() => {
  window.__site = true;
  const EMAIL = 'tosindavidsat@gmail.com';
  const WHATSAPP = '2348106817785';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData = !!(navigator.connection && navigator.connection.saveData);
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];

  /* ── Mobile menu ── */
  const burger = $('.burger');
  const mobileMenu = $('#mobileMenu');
  if (burger && mobileMenu) {
    const setMenu = (open) => {
      mobileMenu.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      document.body.style.overflow = open ? 'hidden' : '';
    };
    burger.addEventListener('click', () => setMenu(!mobileMenu.classList.contains('is-open')));
    mobileMenu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
  }

  /* ── Background videos: poster when near the screen, download + play only while visible ── */
  const pageLoaded = new Promise((res) => {
    if (document.readyState === 'complete') res();
    else window.addEventListener('load', res, { once: true });
  });
  const lazyVideos = $$('video[data-src]');
  const paused = new Set();          // videos paused by the lightbox
  const start = (v) => {
    if (reduceMotion || saveData || paused.has(v)) return;
    const go = () => {
      if (!v.src) v.src = v.dataset.src;
      v.play().catch(() => {});
    };
    if (v.hasAttribute('data-after-load')) pageLoaded.then(() => setTimeout(go, 300));
    else go();
  };
  if ('IntersectionObserver' in window) {
    const posterObs = new IntersectionObserver((entries) => {
      entries.forEach(({ target: v, isIntersecting }) => {
        if (!isIntersecting) return;
        if (!v.poster && v.dataset.poster) v.poster = v.dataset.poster;
        posterObs.unobserve(v);
      });
    }, { rootMargin: '600px 0px' });
    const playObs = new IntersectionObserver((entries) => {
      entries.forEach(({ target: v, isIntersecting }) => {
        v._visible = isIntersecting;
        if (isIntersecting) start(v);
        else if (!v.paused) v.pause();
      });
    }, { threshold: 0.35 });
    lazyVideos.forEach((v) => { posterObs.observe(v); playObs.observe(v); });
  } else {
    lazyVideos.forEach((v) => { if (v.dataset.poster) v.poster = v.dataset.poster; start(v); });
  }

  /* ── Video lightbox: any element with data-video="url" opens it ── */
  let dialog, full;
  const ensureDialog = () => {
    if (dialog) return;
    dialog = document.createElement('dialog');
    dialog.className = 'lightbox';
    dialog.setAttribute('aria-label', 'Video');
    dialog.innerHTML = '<button class="lightbox-close" type="button" aria-label="Close video">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>' +
      '</button><video controls playsinline preload="none"></video>';
    document.body.appendChild(dialog);
    full = $('video', dialog);
    const close = () => dialog.close();
    $('.lightbox-close', dialog).addEventListener('click', close);
    dialog.addEventListener('click', (e) => { if (e.target === dialog) close(); });
    dialog.addEventListener('close', () => {
      full.pause();
      full.removeAttribute('src'); full.load();
      paused.forEach((v) => { paused.delete(v); if (v._visible) start(v); });
    });
  };
  $$('[data-video]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      ensureDialog();
      dialog.style.setProperty('--r', btn.dataset.ratio || '16 / 9');
      dialog.setAttribute('aria-label', btn.dataset.title || 'Video');
      full.poster = btn.dataset.poster || '';
      full.src = btn.dataset.video;
      lazyVideos.forEach((v) => { if (!v.paused) { v.pause(); paused.add(v); } });
      dialog.showModal();
      full.play().catch(() => {});
    });
  });

  /* ── Carousels: [data-carousel] holding a .work-track and prev/next buttons ── */
  $$('[data-carousel]').forEach((root) => {
    const track = $('.work-track', root);
    const prev = $('[data-scroll="prev"]', root);
    const next = $('[data-scroll="next"]', root);
    if (!track || !prev || !next) return;
    const pageStep = () => {
      const styles = getComputedStyle(track);
      const step = $('li', track).getBoundingClientRect().width + (parseFloat(styles.columnGap) || 0);
      const visible = track.clientWidth - parseFloat(styles.paddingLeft);
      return Math.max(1, Math.floor(visible / step)) * step;
    };
    const update = () => {
      prev.disabled = track.scrollLeft <= 2;
      next.disabled = track.scrollLeft >= track.scrollWidth - track.clientWidth - 2;
    };
    const go = (dir) => track.scrollBy({ left: dir * pageStep(), behavior: reduceMotion ? 'auto' : 'smooth' });
    prev.addEventListener('click', () => go(-1));
    next.addEventListener('click', () => go(1));
    track.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  });

  /* ── Scroll reveal ── */
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const revObs = new IntersectionObserver((entries) => {
      entries.forEach(({ target, isIntersecting }) => {
        if (isIntersecting) { target.classList.add('is-in'); revObs.unobserve(target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach((el) => revObs.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-in'));
  }

  /* ── 3D tilt on book covers (mouse only) ── */
  if (!reduceMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    $$('[data-tilt]').forEach((el) => {
      const area = el.closest('[data-tilt-area]') || el;
      area.addEventListener('pointermove', (e) => {
        const r = area.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        el.style.setProperty('--ry', (x * 14).toFixed(2) + 'deg');
        el.style.setProperty('--rx', (-y * 10).toFixed(2) + 'deg');
      });
      area.addEventListener('pointerleave', () => {
        el.style.setProperty('--ry', '0deg');
        el.style.setProperty('--rx', '0deg');
      });
    });
  }

  /* ── Forms: no server needed. They open her email or WhatsApp with the message filled in. ── */
  const fieldLines = (form) => {
    const lines = [];
    $$('input, select, textarea', form).forEach((el) => {
      if (!el.name || el.type === 'submit' || el.type === 'hidden') return;
      if ((el.type === 'checkbox' || el.type === 'radio') && !el.checked) return;
      const value = el.value.trim();
      if (!value) return;
      const label = el.dataset.label ||
        (el.id && $('label[for="' + el.id + '"]', form) ? $('label[for="' + el.id + '"]', form).textContent.trim() : el.name);
      lines.push(label + ': ' + value);
    });
    return lines;
  };
  const status = (form, msg) => {
    const note = $('[role="status"]', form) || $('[role="status"]', form.parentElement);
    if (note) { note.textContent = msg; note.classList.add('form-status'); }
  };

  $$('form[data-mailto]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const subject = form.dataset.mailto || 'Website enquiry';
      const body = fieldLines(form).join('\n') + '\n\n(Sent from tosindavidsat.com.ng)';
      window.location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      status(form, 'Your email app should now open with your message ready to send. If it doesn’t, email ' + EMAIL + ' directly.');
    });
  });

  $$('form[data-whatsapp]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const intro = form.dataset.whatsapp || 'Hello Oluwatosin,';
      const text = intro + '\n\n' + fieldLines(form).join('\n');
      window.open('https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
      status(form, 'WhatsApp should now open with your order ready to send.');
    });
  });

  $$('form[data-newsletter]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = $('input[type="email"]', form).value.trim();
      const body = 'Please add ' + email + ' to your monthly newsletter for parents and teens.';
      window.location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Newsletter sign-up') + '&body=' + encodeURIComponent(body);
      status(form, 'Thank you! Your email app will open so you can confirm your sign-up.');
    });
  });

  /* ── Footer year ── */
  $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
})();
