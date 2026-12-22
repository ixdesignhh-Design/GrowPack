// Menu mobilne
const menuBtn = document.getElementById('menuBtn');
const menu = document.getElementById('menu');
function setMenu(open) {
  menu.classList.toggle('open', open);
  menuBtn.setAttribute('aria-expanded', open);
  menuBtn.textContent = open ? 'Zamknij' : 'Menu';
}
menuBtn.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); menuBtn.focus(); }
});

// Pojawianie się sekcji
const revealer = new IntersectionObserver(entries => {
  for (const e of entries) if (e.isIntersecting) { e.target.classList.add('visible'); revealer.unobserve(e.target); }
}, { threshold: 0.08 });
document.querySelectorAll('.reveal').forEach(el => revealer.observe(el));

// Przyciski oferty ustawiają temat zapytania
const form = document.getElementById('orderForm');
document.querySelectorAll('[data-interest]').forEach(a =>
  a.addEventListener('click', () => { form.elements.interest.value = a.dataset.interest; }));

// Formularz: otwiera program pocztowy z gotową wiadomością (adres w atrybucie data-email)
form.addEventListener('submit', e => {
  e.preventDefault();
  const status = document.getElementById('formStatus');
  const to = form.dataset.email;
  if (!to) {
    status.textContent = 'Formularz nie jest jeszcze aktywny. Zapytanie nie zostało wysłane.';
    return;
  }
  const f = form.elements;
  const subject = `Zapytanie: ${f.interest.value}`;
  const body = `Firma / imię: ${f.name.value}\nE-mail: ${f.email.value}\nTemat: ${f.interest.value}\n\nSpecyfikacja:\n${f.spec.value}`;
  location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  status.textContent = `Wiadomość jest gotowa w Twoim programie pocztowym, wystarczy ją wysłać. Jeśli się nie otworzył, napisz na ${to}.`;
});

// Grzybnia w tle: gęstnieje wraz ze scrollem
{
  const canvas = document.getElementById('mycelium');
  const ctx = canvas.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let width, height, hyphae = [], progress = 0;

  const spawn = (x, y, angle) => {
    const top = Math.random() > 0.5;
    return {
      x: x ?? Math.random() * width,
      y: y ?? (top ? -20 : height + 20),
      angle: angle ?? (top ? Math.PI / 2 : -Math.PI / 2),
      speed: Math.random() * 1.6 + 0.5,
      life: Math.random() * 300 + 150
    };
  };
  const grow = h => {
    if (--h.life < 0) return false;
    const { x, y } = h;
    h.angle += (Math.random() - 0.5) * (0.18 + progress * 0.3);
    h.x += Math.cos(h.angle) * h.speed;
    h.y += Math.sin(h.angle) * h.speed;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(h.x, h.y); ctx.stroke();
    if (Math.random() < 0.012 + progress * 0.02 && hyphae.length < 50 + progress * 110)
      hyphae.push(spawn(h.x, h.y, h.angle + (Math.random() > 0.5 ? 0.8 : -0.8)));
    return h.x > -100 && h.x < width + 100 && h.y > -100 && h.y < height + 100;
  };
  const step = () => {
    ctx.strokeStyle = `rgba(203, 251, 69, ${0.22 + progress * 0.2})`;
    ctx.lineWidth = 0.7 + progress * 0.6;
    // Kopia listy: nowe odgałęzienia dopisywane w trakcie nie mogą zginąć
    const dead = new Set(hyphae.slice().filter(h => !grow(h)));
    hyphae = hyphae.filter(h => !dead.has(h));
    if (hyphae.length < 24 + progress * 60) hyphae.push(spawn());
  };
  const resize = () => {
    // Na telefonach pasek adresu zmienia samą wysokość: nie czyścimy wtedy rysunku
    if (width === innerWidth && Math.abs(height - innerHeight) < 120) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    width = innerWidth; height = innerHeight;
    canvas.width = width * dpr; canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (still) for (let i = 0; i < 500; i++) step();
  };
  let frame = 0;
  const animate = () => {
    // Ślady powoli zanikają
    if (++frame % 4 === 0) {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
      ctx.fillRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'source-over';
    }
    step();
    requestAnimationFrame(animate);
  };
  addEventListener('resize', resize);
  addEventListener('scroll', () => {
    progress = Math.min(1, Math.max(0, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)));
  }, { passive: true });
  resize();
  if (!still) animate();
}
