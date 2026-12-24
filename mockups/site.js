// Content shared by the three mockups.
window.SITE = {
  projects: [
    { id: 'flashback', name: 'Flashback', line: 'A shared album that finds the group’s best photos.', meta: 'Next.js, Supabase. In progress', img: 'img/flashback.jpg', alt: 'Three Flashback phone screens' },
    { id: 'nook', name: 'Nook', line: 'A rainy little window for every corner of your life.', meta: 'Next.js, Leaflet, Web Audio', img: 'img/nook.jpg', alt: 'Nook’s home page: a rainy city window at night', href: 'https://nook-gray-sigma.vercel.app' },
    { id: 'task', name: 'Task4Impact', line: 'Describe a project and get a map of who does what.', meta: 'React UI, with a Hack4Impact team', img: 'img/task.jpg', alt: 'Task4Impact’s sign-in page with a pixel-art train', href: 'https://hackintroproject.web.app' },
    { id: 'storm', name: 'Hurricane damage, from space', line: 'A model that reads satellite images and maps the damage.', meta: 'Computer vision, MIT Beaver Works', alt: 'Illustration of a damage map over a town' }
  ],
  work: [
    ['RTX BBN Technologies', 'Software engineer intern', '2026', 'Interface components for a guided mode that walks people through complex planning software.'],
    ['MIT Beaver Works', 'Student researcher', '2025', 'Led a team of eight training a damage-detection model on 4,000+ satellite images.'],
    ['Acton Institute of Computer Science', 'Programming instructor', '2024–26', 'Taught Scratch online at a nonprofit reaching students in 34 states and 13 countries.'],
    ['Hack4Impact at Penn', 'Education chair', 'Now', '']
  ],
  cover(p) { return p.img ? `<img src="${p.img}" alt="${p.alt}">` : `<canvas data-storm role="img" aria-label="${p.alt}"></canvas>`; },
  // little town seen from above, damage painted in five steps
  storm() {
    document.querySelectorAll('[data-storm]').forEach(cv => { const w = cv.width = 1280, h = cv.height = 800, c = cv.getContext('2d'); let s = 9; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
      c.fillStyle = '#33504a'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(${r() < .5 ? '20,40,38' : '96,126,104'},${r() * .25})`; c.beginPath(); c.ellipse(r() * w, r() * h, 8 + r() * 46, 6 + r() * 24, r() * 3, 0, 7); c.fill(); }
      c.save(); c.translate(w / 2, h / 2); c.rotate(-.21); c.strokeStyle = '#a9b3a6'; c.lineWidth = 13; for (let i = -5; i < 6; i++) { c.beginPath(); c.moveTo(-900, i * 128); c.lineTo(900, i * 128); c.stroke(); c.beginPath(); c.moveTo(i * 190, -700); c.lineTo(i * 190, 700); c.stroke(); }
      const col = ['#e9ece4', '#f4d98b', '#f2a65a', '#e4572e', '#8f1d2c'];
      for (let gx = -6; gx < 6; gx++) for (let gy = -6; gy < 6; gy++) for (let a = 0; a < 3; a++) for (let b = 0; b < 2; b++) { const x = gx * 190 + 22 + a * 52, y = gy * 128 + 20 + b * 48, d = Math.abs(y * .9 + x * .42 + 60 * Math.sin(x / 170)) / 120, k = Math.max(0, Math.min(4, Math.round(4.3 - d * 1.5 + r() * 1.2 - .6)));
        c.fillStyle = '#0004'; c.fillRect(x + 5, y + 6, 40, 36); c.fillStyle = col[k]; c.fillRect(x, y, 40, 36); c.fillStyle = '#fff3'; c.fillRect(x, y, 40, 16); }
      c.restore(); c.strokeStyle = '#1c4a5c'; c.lineWidth = 86; c.beginPath(); c.moveTo(-60, 640); c.bezierCurveTo(300, 520, 520, 900, 1340, 560); c.stroke(); c.strokeStyle = '#2f6b7c'; c.lineWidth = 58; c.stroke(); });
  }
};
