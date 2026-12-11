const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------- ambient floating hearts ---------------- */
const heartsWrap = document.getElementById('floatingHearts');
const heartChars = ['💜', '🩷', '✧'];
if (heartsWrap && !reduceMotion) {
  for (let i = 0; i < 10; i++) {
    const s = document.createElement('span');
    s.textContent = heartChars[i % heartChars.length];
    s.style.left = Math.random() * 100 + '%';
    s.style.animationDuration = (8 + Math.random() * 8) + 's';
    s.style.animationDelay = (Math.random() * 8) + 's';
    s.style.fontSize = (1 + Math.random() * 1.2) + 'rem';
    heartsWrap.appendChild(s);
  }
}

/* ---------------- parallax blobs ---------------- */
const blobs = document.querySelectorAll('.blob');
if (!reduceMotion && window.matchMedia('(pointer:fine)').matches) {
  window.addEventListener('mousemove', (e) => {
    const cx = e.clientX / window.innerWidth - .5;
    const cy = e.clientY / window.innerHeight - .5;
    blobs.forEach((b, i) => {
      const strength = 20 + i * 10;
      b.style.transform = `translate(${cx*strength}px, ${cy*strength}px)`;
    });
  });
}

/* ---------------- cursor sparkle trail ---------------- */
if (!reduceMotion && window.matchMedia('(pointer:fine)').matches) {
  let lastSpark = 0;
  window.addEventListener('mousemove', (e) => {
    const now = Date.now();
    if (now - lastSpark < 60) return;
    lastSpark = now;
    const s = document.createElement('span');
    s.className = 'sparkle';
    s.textContent = Math.random() > .5 ? '✧' : '·';
    s.style.left = e.clientX + 'px';
    s.style.top = e.clientY + 'px';
    s.style.setProperty('--dx', (Math.random() * 20 - 10) + 'px');
    s.style.setProperty('--dy', (-10 - Math.random() * 20) + 'px');
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 700);
  });
}

/* ---------------- journey progress bar + sprite ---------------- */
const journeyFill = document.getElementById('journeyFill');
const journeySprite = document.getElementById('journeySprite');

function updateJourney() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
  if (journeyFill) journeyFill.style.width = pct + '%';
  if (journeySprite) journeySprite.style.left = Math.min(96, Math.max(2, pct)) + '%';
}
window.addEventListener('scroll', updateJourney, { passive: true });
updateJourney();

/* ---------------- scroll reveal: panels + episode card ---------------- */
const revealTargets = document.querySelectorAll('.panel, .episode-card, .letter-para, .letter-sign');
const io = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      if (entry.target.classList.contains('finale')) {
        typewriterFinale(entry.target);
      }
      io.unobserve(entry.target);
    }
  });
}, { threshold: .3 });
revealTargets.forEach(t => io.observe(t));

/* ---------------- typewriter for finale panel ---------------- */
function typewriterFinale(panel) {
  const textEl = panel.querySelector('.type-text');
  const heartEl = panel.querySelector('.heart-mark');
  if (!textEl) return;
  const full = textEl.dataset.text || textEl.textContent;
  textEl.textContent = '';
  const cursor = document.createElement('span');
  cursor.className = 'type-cursor';
  textEl.after(cursor);
  
  if (reduceMotion) {
    textEl.textContent = full;
    cursor.remove();
    if (heartEl) heartEl.classList.add('show');
    return;
  }
  
  let i = 0;
  const speed = 28;
  (function tick() {
    if (i <= full.length) {
      textEl.textContent = full.slice(0, i);
      i++;
      setTimeout(tick, speed);
    } else {
      cursor.remove();
      if (heartEl) heartEl.classList.add('show');
    }
  })();
}

/* ---------------- build-a-heart pixel grid ---------------- */
const heartMap = [
  [0, 1, 1, 0, 1, 1, 0],
  [1, 1, 1, 1, 1, 1, 1],
  [1, 1, 1, 1, 1, 1, 1],
  [0, 1, 1, 1, 1, 1, 0],
  [0, 0, 1, 1, 1, 0, 0],
  [0, 0, 0, 1, 0, 0, 0],
];
const grid = document.getElementById('heartGrid');
const progressEl = document.getElementById('questProgress');
const revealEl = document.getElementById('questReveal');
let total = 0,
  filled = 0;

if (grid) {
  heartMap.flat().forEach(cell => {
    const div = document.createElement('div');
    if (cell === 1) {
      div.className = 'block';
      total++;
      div.addEventListener('click', () => {
        if (!div.classList.contains('filled')) {
          div.classList.add('filled');
          filled++;
          progressEl.textContent = filled + ' / ' + total + ' blocks placed';
          if (filled === total) {
            revealEl.classList.add('show');
            burstConfetti(grid);
            grid.classList.add('shake');
            setTimeout(() => grid.classList.remove('shake'), 500);
          }
        }
      });
    } else {
      div.className = 'block empty';
    }
    grid.appendChild(div);
  });
  progressEl.textContent = '0 / ' + total + ' blocks placed';
}

function burstConfetti(container) {
  if (reduceMotion) return;
  const emojis = ['💜', '🩷', '✨', '💗'];
  for (let i = 0; i < 24; i++) {
    const p = document.createElement('span');
    p.className = 'confetti-piece';
    p.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    const angle = Math.random() * Math.PI * 2;
    const dist = 60 + Math.random() * 90;
    p.style.setProperty('--cx', Math.cos(angle) * dist + 'px');
    p.style.setProperty('--cy', Math.sin(angle) * dist + 'px');
    p.style.setProperty('--cr', (Math.random() * 360) + 'deg');
    container.appendChild(p);
    setTimeout(() => p.remove(), 950);
  }
}