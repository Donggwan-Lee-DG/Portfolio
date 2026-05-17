/* ============================================================
   site.js — global behaviors + per-page renderers
   - Mobile nav toggle
   - Active link marking
   - Footer year
   - Renderers for work, films, writing, profile
   - Film lightbox (YouTube embed)

   Renderers are gated by element presence — every page can include
   this single file and only the relevant code paths execute.

   NOTE: This script uses fetch() to load /assets/data/*.json.
   That works on http(s)/GitHub Pages but NOT on file:// — run a
   local server during development (see README).
   ============================================================ */

(() => {
  'use strict';

  // ---------- utilities ----------
  const $  = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const html = (strings, ...values) => {
    // tiny template tag; HTML-escapes interpolated values unless wrapped in raw()
    const esc = (s) => String(s)
      .replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
      .replaceAll('"','&quot;').replaceAll("'",'&#39;');
    return strings.reduce((out, str, i) => {
      const v = values[i];
      if (v === undefined || v === null) return out + str;
      if (v && v.__raw) return out + str + v.value;
      if (Array.isArray(v)) return out + str + v.join('');
      return out + str + esc(v);
    }, '');
  };
  const raw = (value) => ({ __raw: true, value });

  const formatDate = (iso) => {
    if (!iso) return '';
    const d = new Date(iso);
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  async function loadData(name) {
    const res = await fetch(`assets/data/${name}.json`, { cache: 'no-cache' });
    if (!res.ok) throw new Error(`Could not load ${name}.json`);
    return res.json();
  }

  // Also try ../assets/... so detail pages in subdirs work
  async function loadDataSmart(name) {
    const paths = [`assets/data/${name}.json`, `../assets/data/${name}.json`];
    for (const p of paths) {
      try {
        const res = await fetch(p, { cache: 'no-cache' });
        if (res.ok) return await res.json();
      } catch (_) { /* try next */ }
    }
    throw new Error(`Could not load ${name}.json`);
  }

  // ---------- global ----------
  function initNavToggle() {
    const header = $('.site-header');
    const toggle = $('.nav-toggle');
    if (!header || !toggle) return;
    toggle.addEventListener('click', () => {
      header.classList.toggle('open');
      const open = header.classList.contains('open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.querySelector('.nav-toggle__label').textContent = open ? 'Close' : 'Menu';
    });
  }

  function markCurrentLink() {
    const parts = location.pathname.split('/').filter(Boolean);
    const path = parts.at(-1) || 'index.html';
    const section = parts.at(-2);
    $$('.nav a').forEach(a => {
      const href = (a.getAttribute('href') || '').split('/').pop();
      if (href === path || `${section}.html` === href) a.setAttribute('aria-current', 'page');
    });
  }

  function setFooterYear() {
    const y = $('[data-year]');
    if (y) y.textContent = new Date().getFullYear();
  }

  // ---------- profile bits ----------
  async function injectProfile() {
    const targets = $$('[data-profile]');
    if (!targets.length) return;
    const p = await loadDataSmart('profile');
    targets.forEach(el => {
      const key = el.getAttribute('data-profile');
      if (key === 'links') {
        el.innerHTML = p.links.map(l =>
          html`<li><a href="${l.href}" target="_blank" rel="noopener">${l.label}</a></li>`
        ).join('');
      } else if (key === 'bioLong') {
        el.innerHTML = p.bioLong.map(par => html`<p>${par}</p>`).join('');
      } else if (key === 'affiliations') {
        el.innerHTML = p.affiliations.map(a =>
          html`<dt>${a.label}</dt><dd>${a.value}</dd>`
        ).join('');
      } else if (p[key] !== undefined) {
        el.textContent = p[key];
      }
      // also resolve [data-profile-href]
    });
    $$('[data-profile-href]').forEach(a => {
      const key = a.getAttribute('data-profile-href');
      if (key === 'email' && p.email) {
        a.href = p.email.startsWith('mailto:') ? p.email : `mailto:${p.email}`;
      } else if (p[key]) {
        a.href = p[key];
      }
    });
  }

  // ---------- works ----------
  async function renderWorks() {
    const root = $('[data-render="works"]');
    if (!root) return;
    const limit = parseInt(root.dataset.limit || '0', 10);
    const works = await loadDataSmart('works');
    const items = limit > 0 ? works.slice(0, limit) : works;
    root.innerHTML = items.map((w, i) =>
      html`
        <li>
          <a class="work-row" href="${w.page || '#'}">
            <span class="work-row__num">${String(i + 1).padStart(2, '0')}</span>
            <span>
              <span class="work-row__title">${w.title}</span>
              <span class="work-row__summary">${w.summary}</span>
            </span>
            <span class="work-row__meta">
              <span>${w.kind}</span>
              <span>${w.year}</span>
            </span>
          </a>
        </li>`
    ).join('');
  }

  // ---------- films ----------
  function youtubeThumb(id) {
    // hqdefault is the most reliable across all videos
    return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
  }

  async function renderFilms() {
    const root = $('[data-render="films"]');
    if (!root) return;
    const limit = parseInt(root.dataset.limit || '0', 10);
    const films = await loadDataSmart('films');
    const items = limit > 0 ? films.slice(0, limit) : films;
    root.innerHTML = items.map(f =>
      html`
        <li class="film-card" data-film-id="${f.id}">
          <button class="film-card__frame" type="button" aria-label="Play ${f.title}">
            <img loading="lazy" src="${youtubeThumb(f.id)}" alt="">
            <span class="film-card__play"><span>▸</span></span>
          </button>
          <div class="cluster" style="justify-content: space-between;">
            <h3 class="film-card__title">${f.title}</h3>
            <span class="mono">${f.year}</span>
          </div>
          <div class="film-card__meta">
            <span>${f.kind}</span>
            <span>${f.runtime}</span>
            <span>${f.role}</span>
          </div>
          <p class="film-card__desc">${f.description}</p>
        </li>`
    ).join('');

    // attach lightbox handlers
    root.addEventListener('click', (e) => {
      const card = e.target.closest('.film-card');
      if (!card) return;
      const id = card.dataset.filmId;
      openLightbox(id);
    });
  }

  // ---------- lightbox ----------
  function ensureLightbox() {
    let lb = $('.lightbox');
    if (lb) return lb;
    lb = document.createElement('div');
    lb.className = 'lightbox';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.innerHTML = `
      <div class="lightbox__frame">
        <button class="lightbox__close" type="button" aria-label="Close">Close ✕</button>
        <iframe allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>
      </div>`;
    document.body.appendChild(lb);
    lb.addEventListener('click', (e) => {
      if (e.target === lb || e.target.classList.contains('lightbox__close')) closeLightbox();
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLightbox(); });
    return lb;
  }
  function openLightbox(id) {
    const lb = ensureLightbox();
    const iframe = lb.querySelector('iframe');
    iframe.src = `https://www.youtube.com/embed/${id}?autoplay=1&rel=0`;
    lb.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeLightbox() {
    const lb = $('.lightbox');
    if (!lb) return;
    lb.classList.remove('open');
    lb.querySelector('iframe').src = '';
    document.body.style.overflow = '';
  }

  // ---------- writing ----------
  async function renderWriting() {
    const root = $('[data-render="writing"]');
    if (!root) return;
    const limit = parseInt(root.dataset.limit || '0', 10);
    const posts = await loadDataSmart('writing');
    const items = limit > 0 ? posts.slice(0, limit) : posts;
    root.innerHTML = items.map(p =>
      html`
        <li class="writing-card">
          <div class="mono">${formatDate(p.date)} · ${p.readtime}</div>
          <div>
            <h3><a href="${p.page || '#'}">${p.title}</a></h3>
            <p>${p.excerpt}</p>
          </div>
        </li>`
    ).join('');
  }

  // ---------- boot ----------
  async function init() {
    initNavToggle();
    markCurrentLink();
    setFooterYear();
    try {
      await Promise.all([injectProfile(), renderWorks(), renderFilms(), renderWriting()]);
    } catch (err) {
      console.warn('[site] render error:', err);
      // best-effort — leave skeletons in place rather than crash the page
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
