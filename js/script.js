/* ============================================================
   WAISAI SMART INTEGRATED WEBSITE — Main JS
   ============================================================ */

'use strict';

/* ─── NAVBAR ─── */
(function initNavbar() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;

  // On beranda, start transparent
  const isHome = document.body.dataset.page === 'beranda';
  if (isHome) navbar.classList.add('transparent');

  function onScroll() {
    if (isHome) {
      if (window.scrollY > 80) {
        navbar.classList.remove('transparent');
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
        navbar.classList.add('transparent');
      }
    } else {
      navbar.classList.add('scrolled');
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Hamburger
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');

  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      mobileMenu.classList.toggle('open');
    });
  }

  // Mark active nav link
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a, .mobile-menu a').forEach(a => {
    const href = a.getAttribute('href');
    if (href === currentPath || (currentPath === 'index.html' && href === 'index.html')) {
      a.classList.add('active');
    }
  });
})();

/* ─── SCROLL REVEAL ─── */
(function initReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
})();

/* ─── BAR CHART ANIMATION ─── */
(function initBars() {
  const bars = document.querySelectorAll('.bar-fill[data-width]');
  if (!bars.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.width = entry.target.dataset.width + '%';
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });

  bars.forEach(bar => observer.observe(bar));
})();

/* ─── TICKER DUPLICATE ─── */
(function initTicker() {
  const content = document.querySelector('.ticker-content');
  if (!content) return;
  const clone = content.cloneNode(true);
  content.parentNode.appendChild(clone);
})();

/* ─── FETCH HELPER ─── */
async function fetchData(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Gagal memuat: ${url}`);
  return res.json();
}

/* ─── FORMAT DATE ─── */
function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('id-ID', {
    day: 'numeric', month: 'long', year: 'numeric'
  });
}

/* ─── MODAL ─── */
function openModal(id) {
  const overlay = document.getElementById(id);
  if (!overlay) return;
  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal(id) {
  const overlay = document.getElementById(id);
  if (!overlay) return;
  overlay.classList.remove('open');
  document.body.style.overflow = '';
}

document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', e => {
    if (e.target === overlay) closeModal(overlay.id);
  });
});

document.querySelectorAll('.modal-close').forEach(btn => {
  btn.addEventListener('click', () => {
    const overlay = btn.closest('.modal-overlay');
    if (overlay) closeModal(overlay.id);
  });
});

/* ─── LOADING / EMPTY HELPERS ─── */
function renderLoading(container, msg = 'Memuat data...') {
  container.innerHTML = `
    <div class="loading">
      <div class="spinner"></div>
      <p>${msg}</p>
    </div>`;
}

function renderEmpty(container, msg = 'Data belum tersedia.') {
  container.innerHTML = `
    <div class="empty-state">
      <div class="icon">📭</div>
      <h3>Belum Ada Data</h3>
      <p>${msg}</p>
    </div>`;
}

function renderError(container, msg = 'Gagal memuat data.') {
  container.innerHTML = `
    <div class="empty-state">
      <div class="icon">⚠️</div>
      <h3>Terjadi Kesalahan</h3>
      <p>${msg}</p>
    </div>`;
}

/* ─── BADGE COLOR BY CATEGORY ─── */
function badgeClass(kategori) {
  const map = {
    'Pemerintahan': 'badge-ocean',
    'Kegiatan': 'badge-teal',
    'Pengumuman': 'badge-coral',
    'Kesehatan': 'badge-teal',
    'Pendidikan': 'badge-sand',
    'Ekonomi': 'badge-sand',
  };
  return map[kategori] || 'badge-teal';
}

/* ─── COUNTER ANIMATION ─── */
function animateCounter(el, target, suffix = '', duration = 1800) {
  let start = 0;
  const step = target / (duration / 16);
  const timer = setInterval(() => {
    start = Math.min(start + step, target);
    el.textContent = Math.floor(start).toLocaleString('id-ID') + suffix;
    if (start >= target) clearInterval(timer);
  }, 16);
}

function initCounters() {
  const counters = document.querySelectorAll('[data-count]');
  if (!counters.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.dataset.count, 10);
        const suffix = el.dataset.suffix || '';
        animateCounter(el, target, suffix);
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(c => observer.observe(c));
}

initCounters();

/* ─── BERANDA — HERO NEWS LOAD ─── */
async function loadHeroNews() {
  const container = document.getElementById('heroNews');
  if (!container) return;

  renderLoading(container);
  try {
    const berita = await fetchData('data/berita.json');
    const sorted = [...berita].sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal));
    const latest = sorted.slice(0, 4);

    if (!latest.length) { renderEmpty(container); return; }

    const [featured, ...rest] = latest;

    const sideHTML = rest.map(b => `
      <a href="berita-detail.html?id=${b.id}" class="news-mini">
        <div class="news-mini-img">
          ${b.foto ? `<img src="${b.foto}" alt="${b.judul}" loading="lazy">` : '📰'}
        </div>
        <div class="news-mini-body">
          <span class="badge ${badgeClass(b.kategori)}">${b.kategori}</span>
          <h4>${b.judul}</h4>
          <span>${formatDate(b.tanggal)}</span>
        </div>
      </a>`).join('');

    container.innerHTML = `
      <div class="news-grid">
        <a href="berita-detail.html?id=${featured.id}" class="news-card featured">
          <div class="news-card-img">
            ${featured.foto
              ? `<img src="${featured.foto}" alt="${featured.judul}" loading="lazy">`
              : '📰'}
          </div>
          <div class="news-card-body">
            <div class="news-card-meta">
              <span class="badge ${badgeClass(featured.kategori)}">${featured.kategori}</span>
              <span class="news-card-date">${formatDate(featured.tanggal)}</span>
            </div>
            <h3>${featured.judul}</h3>
            <p>${featured.ringkasan}</p>
          </div>
        </a>
        <div class="news-side">${sideHTML}</div>
      </div>`;
  } catch (e) {
    renderError(container, 'Gagal memuat berita terkini.');
    console.error(e);
  }
}

loadHeroNews();

/* ─── BERANDA — STATS LOAD ─── */
async function loadStats() {
  const section = document.getElementById('statSection');
  if (!section) return;

  try {
    const bps = await fetchData('data/bps.json');

    // Update stat cards
    ['penduduk', 'laki', 'perempuan', 'kelurahan'].forEach(key => {
      const el = section.querySelector(`[data-count="${key}"]`);
      if (el && bps[key] !== undefined) {
        el.setAttribute('data-count', bps[key]);
      }
    });

    // Build bar chart
    const chartEl = section.querySelector('#pendudukChart');
    if (chartEl && bps.per_kelurahan) {
      const max = Math.max(...bps.per_kelurahan.map(k => k.jumlah));
      chartEl.innerHTML = bps.per_kelurahan.map(k => `
        <div class="bar-item">
          <span class="bar-label">${k.nama}</span>
          <div class="bar-track">
            <div class="bar-fill" data-width="${Math.round(k.jumlah / max * 100)}"></div>
          </div>
          <span class="bar-value">${k.jumlah.toLocaleString('id-ID')}</span>
        </div>`).join('');

      // Re-init bars
      document.querySelectorAll('.bar-fill[data-width]').forEach(bar => {
        const observer = new IntersectionObserver((entries) => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              entry.target.style.width = entry.target.dataset.width + '%';
              observer.unobserve(entry.target);
            }
          });
        }, { threshold: 0.3 });
        observer.observe(bar);
      });
    }

    // Re-init counters after data loaded
    initCounters();

  } catch (e) {
    console.error('Gagal memuat statistik:', e);
  }
}

loadStats();

/* ─── BERANDA — LAYANAN PREVIEW ─── */
async function loadLayananPreview() {
  const container = document.getElementById('layananPreview');
  if (!container) return;

  try {
    const layanan = await fetchData('data/layanan.json');
    const preview = layanan.slice(0, 4);

    container.innerHTML = preview.map(l => `
      <div class="layanan-card reveal" onclick="showLayanan('${l.id}')">
        <div class="layanan-icon">${l.ikon}</div>
        <h4>${l.nama}</h4>
        <p>${l.deskripsi}</p>
        <div class="layanan-meta">
          ⏱ ${l.estimasi_waktu}
        </div>
      </div>`).join('');

    // Re-observe new reveals
    document.querySelectorAll('.reveal:not(.visible)').forEach(el => {
      const observer = new IntersectionObserver(entries => {
        entries.forEach(e => {
          if (e.isIntersecting) { e.target.classList.add('visible'); observer.unobserve(e.target); }
        });
      }, { threshold: 0.1 });
      observer.observe(el);
    });

    // Store layanan globally for modal
    window._layananData = layanan;

  } catch (e) {
    renderError(container, 'Gagal memuat layanan.');
    console.error(e);
  }
}

loadLayananPreview();

/* ─── LAYANAN MODAL ─── */
window.showLayanan = function(id) {
  const layanan = (window._layananData || []).find(l => l.id === id);
  if (!layanan) return;

  const modal = document.getElementById('layananModal');
  if (!modal) return;

  modal.querySelector('.modal-title').textContent = layanan.nama;
  modal.querySelector('.modal-duration').innerHTML = `⏱ ${layanan.estimasi_waktu}`;
  modal.querySelector('.modal-req').innerHTML = layanan.persyaratan
    .map(r => `<li>${r}</li>`).join('');
  modal.querySelector('.modal-steps').innerHTML = layanan.langkah
    .map((s, i) => `<li><span class="step-num">${i + 1}</span><span>${s}</span></li>`).join('');

  openModal('layananModalOverlay');
};

/* ─── BERANDA — KELURAHAN ─── */
async function loadKelurahanPreview() {
  const container = document.getElementById('kelurahanPreview');
  if (!container) return;

  try {
    const data = await fetchData('data/bps.json');
    if (!data.per_kelurahan) return;

    container.innerHTML = data.per_kelurahan.map(k => `
      <a href="kelurahan.html?slug=${k.slug}" class="kelurahan-card reveal">
        <div class="kel-icon">🏘</div>
        <h4>${k.nama}</h4>
        <p>${k.jumlah.toLocaleString('id-ID')} jiwa</p>
      </a>`).join('');

    document.querySelectorAll('.reveal:not(.visible)').forEach(el => {
      const observer = new IntersectionObserver(entries => {
        entries.forEach(e => {
          if (e.isIntersecting) { e.target.classList.add('visible'); observer.unobserve(e.target); }
        });
      }, { threshold: 0.1 });
      observer.observe(el);
    });

  } catch (e) {
    console.error('Gagal memuat kelurahan:', e);
  }
}

loadKelurahanPreview();

/* ─── BERANDA — PERDES PREVIEW ─── */
async function loadPerdesPreview() {
  const container = document.getElementById('perdesPreview');
  if (!container) return;

  try {
    const perdes = await fetchData('data/perdes.json');
    const preview = perdes.slice(0, 5);

    container.innerHTML = preview.map(p => `
      <div class="perdes-item reveal">
        <div class="perdes-icon">📄</div>
        <div class="perdes-info">
          <h4>${p.judul}</h4>
          <p>${p.deskripsi}</p>
        </div>
        <span class="perdes-year">${p.tahun}</span>
        ${p.file_pdf
          ? `<a href="${p.file_pdf}" target="_blank" class="btn btn-ghost" download>⬇ Unduh</a>`
          : '<span class="badge badge-sand">Segera</span>'}
      </div>`).join('');

    document.querySelectorAll('.reveal:not(.visible)').forEach(el => {
      const observer = new IntersectionObserver(entries => {
        entries.forEach(e => {
          if (e.isIntersecting) { e.target.classList.add('visible'); observer.unobserve(e.target); }
        });
      }, { threshold: 0.1 });
      observer.observe(el);
    });

  } catch (e) {
    console.error('Gagal memuat perdes:', e);
  }
}

loadPerdesPreview();



const kelurahan = [
  ['Waisai Kota', '(0951) 21002'],
  ['Sapordanco', '(0951) 21003'],
  ['Warmashit', '(0951) 21004'],
  ['Bonkawir', '(0951) 21005']
];

const container = document.getElementById("kelurahan-list");

container.innerHTML = kelurahan.map(([nama, telp], index) => {

  const telClean = telp.replace(/[^0-9]/g, "");

  return `
  <div style="display:flex; justify-content:space-between; font-size:0.85rem; color:var(--text-mid); padding:6px 0; ${index !== kelurahan.length - 1 ? 'border-bottom:1px solid var(--sand-dark);' : ''}">
    <span>${nama}</span>
    <a href="tel:${telClean}" style="color:var(--ocean-teal); font-weight:700;">${telp}</a>
  </div>
  `;

}).join('');


