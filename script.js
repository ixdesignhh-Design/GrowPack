// Teksty formularza w językach strony
const T = {
  pl: { off: 'Formularz nie jest jeszcze aktywny. Zapytanie nie zostało wysłane.', subject: 'Zapytanie', name: 'Firma / imię', topic: 'Temat', spec: 'Specyfikacja',
        ready: to => `Wiadomość jest gotowa w Twoim programie pocztowym, wystarczy ją wysłać. Jeśli się nie otworzył, napisz na ${to}.` },
  de: { off: 'Das Formular ist noch nicht aktiv. Ihre Anfrage wurde nicht gesendet.', subject: 'Anfrage', name: 'Firma / Name', topic: 'Thema', spec: 'Spezifikation',
        ready: to => `Die Nachricht ist in Ihrem E-Mail-Programm vorbereitet und muss nur noch gesendet werden. Falls es sich nicht geöffnet hat, schreiben Sie an ${to}.` },
  en: { off: 'This form is not active yet. Your enquiry has not been sent.', subject: 'Enquiry', name: 'Company / name', topic: 'Topic', spec: 'Specification',
        ready: to => `The message is ready in your email app, just press send. If it did not open, write to ${to}.` }
}[document.documentElement.lang];

// Zakładki: adres po # wybiera sekcję
const sections = [...document.querySelectorAll('main > section')];
const views = [...new Set(sections.map(s => s.dataset.view))];
const tabs = document.getElementById('tabs');
const sub = document.getElementById('sub');
const pager = document.getElementById('pager');
let current = null;

function link(section, text) {
  const a = document.createElement('a');
  a.href = '#' + section.id;
  a.textContent = text ?? section.dataset.tab;
  if (section === current) a.setAttribute('aria-current', 'page');
  return a;
}
function centre(nav) {
  const a = nav.querySelector('[aria-current]');
  if (a) nav.scrollLeft = a.offsetLeft - (nav.clientWidth - a.offsetWidth) / 2;
}
function show() {
  const target = document.getElementById(location.hash.slice(1));
  const next = target?.closest('main > section') ?? sections[0];
  if (next !== current) {
    current = next;
    sections.forEach(s => s.classList.toggle('active', s === current));
    const view = current.dataset.view;
    for (const a of tabs.children) {
      const same = document.querySelector(a.getAttribute('href')).dataset.view === view;
      same ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
    }
    const group = sections.filter(s => s.dataset.view === view);
    sub.hidden = group.length < 2;
    sub.replaceChildren(...group.map(s => link(s)));
    const i = sections.indexOf(current);
    pager.hidden = i === 0;
    pager.replaceChildren(...[
      i > 0 && link(sections[i - 1], '← ' + sections[i - 1].dataset.tab),
      sections[i + 1] && link(sections[i + 1], sections[i + 1].dataset.tab + ' →')
    ].filter(Boolean));
    centre(tabs); centre(sub);
    progress = views.indexOf(view) / (views.length - 1);
  }
  // Zmiana języka zostawia czytelnika w tej samej zakładce
  document.querySelectorAll('#langs a').forEach(a => { a.hash = '#' + current.id; });
  if (target && target !== current && current.contains(target)) target.scrollIntoView({ block: 'center' });
  else scrollTo(0, 0);
}
let progress = 0;
document.querySelector(`#langs [hreflang="${document.documentElement.lang}"]`).setAttribute('aria-current', 'true');
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
addEventListener('hashchange', show);
show();

// Przyciski oferty ustawiają temat zapytania
const form = document.getElementById('orderForm');
document.querySelectorAll('[data-interest]').forEach(a =>
  a.addEventListener('click', () => { form.elements.interest.value = document.querySelectorAll('[name=interest]')[a.dataset.interest].value; }));

// Formularz: otwiera program pocztowy z gotową wiadomością (adres w atrybucie data-email)
form.addEventListener('submit', e => {
  e.preventDefault();
  const status = document.getElementById('formStatus');
  const to = form.dataset.email;
  if (!to) {
    status.textContent = T.off;
    return;
  }
  const f = form.elements;
  const subject = `${T.subject}: ${f.interest.value}`;
  const body = `${T.name}: ${f.name.value}\nE-mail: ${f.email.value}\n${T.topic}: ${f.interest.value}\n\n${T.spec}:\n${f.spec.value}`;
  location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  status.textContent = T.ready(to);
});

// Grzybnia w tle: gęstnieje z każdą kolejną zakładką
{
  const canvas = document.getElementById('mycelium');
  const ctx = canvas.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let width, height, hyphae = [];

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
  resize();
  if (!still) animate();
}
