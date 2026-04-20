// ===== VanillaPipl Server Script =====

const SERVER_IP = 'mc.vanillapipl.fun';
const SERVER_PORT = 25926;
const API_URL = `https://api.mcstatus.io/v2/status/java/${SERVER_IP}:${SERVER_PORT}`;

// ===== NAV SCROLL EFFECT =====
const nav = document.querySelector('nav');
if (nav) {
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 30);
  });
}

// ===== HAMBURGER MENU =====
const hamburger = document.querySelector('.hamburger');
const mobileMenu = document.querySelector('.mobile-menu');

if (hamburger && mobileMenu) {
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    mobileMenu.classList.toggle('open');
  });

  // Close on link click
  mobileMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      mobileMenu.classList.remove('open');
    });
  });

  // Close on outside click
  document.addEventListener('click', (e) => {
    if (!nav.contains(e.target)) {
      hamburger.classList.remove('open');
      mobileMenu.classList.remove('open');
    }
  });
}

// ===== ACTIVE NAV LINK =====
const currentPage = window.location.pathname.split('/').pop() || 'index.html';
document.querySelectorAll('.nav-links a, .mobile-menu a').forEach(link => {
  const href = link.getAttribute('href');
  if (href === currentPage || (currentPage === '' && href === 'index.html')) {
    link.classList.add('active');
  }
});

// ===== IP COPY =====
function initIPCopy() {
  const ipBlock = document.querySelector('.ip-block');
  const copyBtn = document.querySelector('.ip-copy-btn');
  
  const dosCopy = async () => {
    try {
      await navigator.clipboard.writeText(`${SERVER_IP}:${SERVER_PORT}`);
      showToast('✓ IP скопирован!');
      if (copyBtn) {
        copyBtn.classList.add('copied');
        copyBtn.innerHTML = '✓ Скопировано';
        setTimeout(() => {
          copyBtn.classList.remove('copied');
          copyBtn.innerHTML = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg> Копировать';
        }, 2000);
      }
    } catch {
      showToast('Нажмите, чтобы скопировать: ' + SERVER_IP + ':' + SERVER_PORT);
    }
  };

  if (ipBlock) ipBlock.addEventListener('click', dosCopy);
  if (copyBtn) copyBtn.addEventListener('click', (e) => { e.stopPropagation(); dosCopy(); });
}

// ===== TOAST =====
function showToast(message) {
  let toast = document.querySelector('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.innerHTML = `<span style="color:var(--green)">⬡</span> ${message}`;
  toast.classList.add('show');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove('show'), 3000);
}

// ===== SERVER STATUS API =====
async function fetchServerStatus() {
  const onlineEls = document.querySelectorAll('.player-count');
  const statusEls = document.querySelectorAll('.server-status');
  const maxEls = document.querySelectorAll('.player-max');
  const versionEls = document.querySelectorAll('.server-version');

  // Show loading
  onlineEls.forEach(el => el.textContent = '...');
  statusEls.forEach(el => el.textContent = 'Проверка...');

  try {
    const res = await fetch(API_URL, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error('API error');
    const data = await res.json();

    const online = data.online;
    const players = data.players?.online ?? 0;
    const maxPlayers = data.players?.max ?? 20;
    const version = data.version?.name_clean ?? 'Unknown';

    onlineEls.forEach(el => {
      el.textContent = players;
      animateNumber(el, 0, players, 800);
    });
    maxEls.forEach(el => el.textContent = maxPlayers);
    statusEls.forEach(el => {
      el.textContent = online ? '🟢 В сети' : '🔴 Офлайн';
      el.dataset.status = online ? 'ok' : 'offline';
    });
    versionEls.forEach(el => el.textContent = version);

    // Update stat blocks color
    document.querySelectorAll('.online-stat.status-block').forEach(el => {
      el.classList.toggle('status-ok', online);
      el.classList.toggle('status-offline', !online);
    });

  } catch (err) {
    onlineEls.forEach(el => el.textContent = '—');
    statusEls.forEach(el => { el.textContent = '⚠ Недоступен'; });
    console.warn('Could not fetch server status:', err);
  }
}

function animateNumber(el, from, to, duration) {
  if (from === to) return;
  const start = performance.now();
  const update = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const ease = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(from + (to - from) * ease);
    if (progress < 1) requestAnimationFrame(update);
  };
  requestAnimationFrame(update);
}

// ===== SCROLL REVEAL =====
function initReveal() {
  const elements = document.querySelectorAll('.reveal');
  if (!elements.length) return;
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => entry.target.classList.add('visible'), i * 80);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  elements.forEach(el => observer.observe(el));
}

// ===== PARTICLES =====
function initParticles() {
  const container = document.querySelector('.hero-particles');
  if (!container) return;

  const colors = ['#00ff88', '#00d4ff', '#00cc6a', '#ffffff'];
  const count = 20;

  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const color = colors[Math.floor(Math.random() * colors.length)];
    p.style.cssText = `
      left: ${Math.random() * 100}%;
      background: ${color};
      box-shadow: 0 0 6px ${color};
      --duration: ${6 + Math.random() * 8}s;
      --delay: ${Math.random() * 8}s;
      width: ${4 + Math.random() * 6}px;
      height: ${4 + Math.random() * 6}px;
    `;
    container.appendChild(p);
  }
}

// ===== HERO TYPING EFFECT =====
function initTyping() {
  const el = document.querySelector('.typing-text');
  if (!el) return;
  const words = ['Ванильный сервер', 'Настоящий Minecraft', 'Дружное сообщество', 'Без читов и гримов'];
  let wordIndex = 0, charIndex = 0, deleting = false;

  function type() {
    const word = words[wordIndex];
    if (!deleting) {
      el.textContent = word.substring(0, charIndex + 1);
      charIndex++;
      if (charIndex === word.length) {
        deleting = true;
        setTimeout(type, 1800);
        return;
      }
    } else {
      el.textContent = word.substring(0, charIndex - 1);
      charIndex--;
      if (charIndex === 0) {
        deleting = false;
        wordIndex = (wordIndex + 1) % words.length;
      }
    }
    setTimeout(type, deleting ? 60 : 90);
  }
  setTimeout(type, 500);
}

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
  initIPCopy();
  initReveal();
  initParticles();
  initTyping();
  
  // Fetch status on pages that need it
  if (document.querySelector('.player-count') || document.querySelector('.server-status')) {
    fetchServerStatus();
    // Refresh every 60s
    setInterval(fetchServerStatus, 60000);
  }
});
