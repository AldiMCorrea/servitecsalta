/* Shared by every page: symptom guide, cooling scroll, reveal, theme */
(() => {
  const WA = '5493875176758';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Symptom guide. Edit the texts here. [symptom, usual causes, what to do meanwhile] ---- */
  const GUIDE = {
    auto: { tab: 'Auto', what: 'el aire del auto', ask: 'Mi auto es (marca, modelo y año): ', items: [
      ['Tira aire, pero caliente', ['Falta de gas por una pérdida', 'El compresor no engancha', 'Una falla eléctrica o de un sensor'], 'No lo recargues sin buscar la pérdida: el gas se vuelve a ir.'],
      ['Enfría en ruta, pero no en la ciudad', ['El electroventilador no funciona bien', 'El condensador está sucio o tapado', 'La carga de gas no es la correcta'], 'Fijate si también sube la temperatura del motor. Si sube, no lo sigas usando.'],
      ['Sale poco aire', ['El filtro de habitáculo está tapado', 'Falla el ventilador interior', 'El evaporador está sucio o congelado'], 'Probá todas las velocidades y contanos en cuáles sale aire.'],
      ['Tiene mal olor', ['Hongos o humedad en el evaporador', 'El filtro de habitáculo está vencido', 'El desagüe está tapado'], 'Antes de llegar, apagá el frío y dejá el ventilador unos minutos. Ayuda a secar.'],
      ['Hace ruido al prenderlo', ['Desgaste en el compresor o su polea', 'La correa está floja o gastada', 'Algo roza en el ventilador'], 'Apagá el aire hasta revisarlo para no agrandar el daño.'],
    ] },
    comercial: { tab: 'Comercio', what: 'un equipo del comercio', ask: 'El equipo es (marca y modelo): ', items: [
      ['La heladera no enfría', ['El condensador está sucio', 'Pérdida de gas', 'Falla en el compresor, el ventilador o el termostato'], 'Pasá la mercadería a otro equipo y evitá abrir la puerta.'],
      ['Forma mucho hielo', ['El burlete no cierra bien', 'Falla el descongelado', 'La puerta queda abierta o se abre mucho'], 'No saques el hielo con objetos filosos: podés pinchar la cañería.'],
      ['La cortadora no corta parejo', ['La cuchilla perdió el filo', 'Hay que ajustar el carro o la guía', 'Desgaste en la cuchilla'], 'No fuerces el producto contra la cuchilla.'],
      ['La cortadora no arranca o se frena', ['Falla en la llave o la conexión', 'Problema en el motor', 'Correa o transmisión gastada'], 'Desenchufala antes de tocarla o limpiarla.'],
      ['La balanza pesa mal', ['Hay que calibrarla', 'La celda de carga está dañada', 'No está nivelada o algo roza el plato'], 'Revisá que esté nivelada y sin nada debajo del plato.'],
    ] },
    hogar: { tab: 'Casa', what: 'el aire de casa', ask: 'El equipo es (marca y frigorías): ', items: [
      ['Enfría poco', ['Los filtros están sucios', 'La unidad de afuera está sucia o sin ventilación', 'Falta de gas por una pérdida'], 'Lavá los filtros con agua, dejalos secar y volvé a probar.'],
      ['Gotea adentro', ['El desagüe está tapado', 'La unidad quedó mal nivelada', 'El evaporador se congela'], 'Apagalo y poné un recipiente. No dejes que el agua llegue a un enchufe.'],
      ['No prende', ['Las pilas del control o la alimentación', 'La plaqueta', 'Falla en la instalación eléctrica'], 'Revisá la térmica una sola vez. Si vuelve a saltar, no insistas.'],
      ['Quiero instalar uno nuevo', ['Definimos dónde va cada unidad', 'Vemos el recorrido de la cañería y el desagüe', 'Revisamos la conexión eléctrica'], 'Mandanos una foto de la pared y otra del lugar donde iría la unidad de afuera.'],
    ] },
  };
  $$('[data-guide]').forEach((box) => {
    const keys = box.dataset.guide ? [box.dataset.guide] : Object.keys(GUIDE);
    const tabs = $('.gtabs', box), list = $('.gsym', box), ans = $('.gans', box);
    let k = keys[0];
    const btn = (text, on, fn) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.setAttribute('aria-pressed', on); b.onclick = fn; return b; };
    const show = (i, user) => {
      const g = GUIDE[k], [sym, why, tip] = g.items[i], inst = /^Quiero/.test(sym);
      [...list.children].forEach((li, n) => li.firstChild.setAttribute('aria-pressed', n === i));
      const msg = `¡Hola Servitec! Consulto por ${g.what}: ${sym.toLowerCase()}.\n${g.ask}`;
      ans.innerHTML = `<h3>${sym}</h3><h4>${inst ? 'Qué vemos primero' : 'Suele ser'}</h4><ul>${why.map((w) => `<li>${w}</li>`).join('')}</ul><p class="tip"><b>${inst ? 'Para adelantar:' : 'Mientras tanto:'}</b> ${tip}</p><a class="btn" target="_blank" rel="noopener" href="https://wa.me/${WA}?text=${encodeURIComponent(msg)}">Consultar por esto</a>${inst ? '' : '<small>Es una orientación. La falla se confirma revisando el equipo.</small>'}`;
      ans.classList.remove('swap'); void ans.offsetWidth; if (user) ans.classList.add('swap');
      if (user && innerWidth <= 820) ans.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
    };
    const draw = () => {
      tabs.replaceChildren(...keys.map((x) => btn(GUIDE[x].tab, x === k, () => { k = x; draw(); })));
      tabs.hidden = keys.length < 2; if (tabs.hidden) tabs.style.display = 'none';
      list.replaceChildren(...GUIDE[k].items.map((it, i) => { const li = document.createElement('li'); li.append(btn(it[0], false, () => show(i, true))); return li; }));
      show(0);
    };
    draw();
  });

  /* ---- The page cools down as you scroll: 33° at the top, 4° at the end ---- */
  const cool = $('.cool'), fall = $('#fall'), deg = (n) => n.toFixed(1).replace('.', ',');
  let tick = 0;
  const paint = () => {
    tick = 0;
    const max = document.documentElement.scrollHeight - innerHeight, p = Math.min(1, Math.max(0, scrollY / max));
    if (cool) { cool.style.setProperty('--p', p.toFixed(4)); cool.lastElementChild.textContent = Math.round(33 - 29 * p) + '°'; cool.classList.toggle('on', p > .02); }
    if (fall) {
      const r = fall.getBoundingClientRect(), q = still ? 1 : Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
      const t = Math.min(1, Math.max(0, (q - .12) / .7)), step = Math.min(3, q < .16 ? 0 : q < .46 ? 1 : q < .76 ? 2 : 3);
      if (cool) cool.classList.toggle('mute', r.top < innerHeight * .6 && r.bottom > innerHeight * .4);
      fall.style.setProperty('--q', t.toFixed(3)); $('#fallN').textContent = deg(32.9 - 29.1 * t);
      $$('.say p', fall).forEach((e, i) => e.classList.toggle('on', i === step));
      $$('.pics img', fall).forEach((e, i) => e.classList.toggle('on', i === step));
    }
  };
  const ask = () => { if (!tick) tick = requestAnimationFrame(paint); };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); paint();

  /* ---- Hero photos: one every 2 s. Waits for each photo to load; pauses off screen ---- */
  const slides = $('#slides');
  if (slides) {
    const pics = $$('img', slides), stop = $('#slidesStop'), cap = $('#capReal');
    let n = 0, paused = still, seen = true;
    const set = () => { stop.setAttribute('aria-pressed', paused); stop.setAttribute('aria-label', paused ? 'Reanudar las fotos' : 'Pausar las fotos'); };
    const load = () => pics.forEach((p) => { if (p.dataset.src) { p.src = p.dataset.src; delete p.dataset.src; } });
    if (document.readyState === 'complete') load(); else addEventListener('load', load);
    setInterval(() => {
      if (paused || !seen || document.hidden) return;
      const next = (n + 1) % pics.length, p = pics[next];
      if (!p.complete || !p.naturalWidth) return;
      pics[n].classList.remove('on'); p.classList.add('on'); n = next;
      cap.hidden = !('real' in p.dataset);
    }, 2000);
    stop.addEventListener('click', () => { paused = !paused; set(); }); set();
    if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(slides);
  }

  $$('video[data-auto]').forEach((v) => { if (!still) v.play().catch(() => {}); });

  const today = new Date().getDay();
  $$('#hours [data-d]').forEach((li) => li.classList.toggle('today', +li.dataset.d === today));

  /* open / closed right now, in Salta time (same hours as the list in the page) */
  const H = { Mon: [9, 20], Tue: [9, 20], Wed: [9, 20.5], Thu: [9, 20], Fri: [9, 20], Sat: [9, 15] };
  try {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Argentina/Salta', weekday: 'short', day: 'numeric', month: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).map((x) => [x.type, x.value]));
    const t = +p.hour + p.minute / 60, h = ['12/24', '12/31'].includes(`${p.month}/${p.day}`) && H[p.weekday] ? [9, 15] : H[p.weekday], open = !!h && t >= h[0] && t < h[1];
    /* holidays: never claim to be open; add dates here as month/day */
    const HOLI = ['1/1', '5/1', '12/25'], md = `${p.month}/${p.day}`, eve = ['12/31', '4/30', '12/24'].includes(md);
    const till = h && (h[1] % 1 ? Math.floor(h[1]) + ':30' : h[1] + ':00');
    const next = h && t < h[0] ? 'hoy a las 9:00' : p.weekday === 'Sat' ? 'el lunes a las 9:00' : 'mañana a las 9:00';
    $$('[data-open]').forEach((e) => { if (HOLI.includes(md)) { e.textContent = 'Feriado, consultá el horario'; e.classList.add('no'); return; } e.textContent = !open && eve && next.startsWith('mañana') ? 'Cerrado por hoy' : open ? `Abierto hasta las ${till}` : `Cerrado, abre ${next}`; e.classList.add(open ? 'yes' : 'no'); });
  } catch (e) {}

  const io = 'IntersectionObserver' in window ? new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { threshold: .12 }) : null;
  $$('.reveal').forEach((el) => io ? io.observe(el) : el.classList.add('in'));

  $('#toggle').addEventListener('click', () => {
    const root = document.documentElement;
    const cur = root.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    const next = cur === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('servitec-theme', next); } catch (e) {}
  });
})();
