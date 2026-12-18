{
const BR = { b1: { wa: '917567271226', area: '150 Feet Ring Road' }, b2: { wa: '917435071226', area: 'University Road' }, b3: { wa: '917600571226', area: 'Speedwell Chowk' } };
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const wa = (num, text) => 'https://wa.me/' + num + '?text=' + encodeURIComponent(text);

// header + menu
const top = $('#top'), burger = $('#burger'), nav = $('#nav'), totop = $('#totop');
const onScroll = () => { top && top.classList.toggle('scrolled', scrollY > 20); totop && totop.classList.toggle('on', scrollY > 600); };
addEventListener('scroll', onScroll, { passive: true }); onScroll();
burger && burger.addEventListener('click', () => { const o = nav.classList.toggle('open'); burger.classList.toggle('x', o); burger.setAttribute('aria-label', o ? 'Close menu' : 'Open menu'); });
$$('.dd>button').forEach(b => b.addEventListener('click', () => { const d = b.parentElement, o = d.classList.toggle('open'); b.setAttribute('aria-expanded', o); }));
totop && totop.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));
const yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();

// reveal on scroll
const revealer = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); revealer.unobserve(x.target); } }), { threshold: .12 });
$$('.reveal').forEach(el => revealer.observe(el));

// counters
const counter = new IntersectionObserver(es => es.forEach(x => {
  if (!x.isIntersecting) return; counter.unobserve(x.target);
  const el = x.target, end = +el.dataset.count, suf = el.dataset.suffix || '', t0 = performance.now();
  const step = t => { const k = Math.min(1, (t - t0) / 1600), v = Math.round(end * (1 - Math.pow(1 - k, 3))); el.textContent = v + suf; if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}), { threshold: .5 });
$$('[data-count]').forEach(el => counter.observe(el));

// enquiry form -> WhatsApp (no API)
const form = $('#enq');
if (form) form.addEventListener('submit', ev => {
  ev.preventDefault();
  const v = id => ($('#' + id).value || '').trim();
  const out = $('#sent');
  if (!v('f-name')) { out.className = 'sent on'; out.style.background = '#fff1ee'; out.style.color = '#8a2a1b'; out.textContent = 'Please enter your name.'; $('#f-name').focus(); return; }
  const b = BR[v('f-branch')] || BR.b1;
  const text = `Hi Flexfinity Gym (${b.area})!\nName: ${v('f-name')}\nMobile: ${v('f-phone') || '-'}\nInterested in: ${v('f-svc')}\nGoal: ${v('f-goal')}\nPreferred time: ${v('f-time')}` + (v('f-msg') ? `\nMessage: ${v('f-msg')}` : '');
  const url = wa(b.wa, text);
  let w = null; try { w = window.open(url, '_blank', 'noopener'); } catch (e) {}
  out.className = 'sent on'; out.style.background = ''; out.style.color = '';
  out.innerHTML = 'Your message is ready. <a target="_blank" rel="noopener">Open WhatsApp to send it →</a>';
  out.querySelector('a').href = url;
});

// gallery filter + lightbox
const gal = $('#gal');
if (gal) {
  const figs = $$('#gal figure'), lb = $('#lb'), lbin = $('#lbin'); let cur = 0;
  $$('.filters button').forEach(b => b.addEventListener('click', () => {
    $$('.filters button').forEach(x => x.classList.toggle('on', x === b));
    figs.forEach(f => f.classList.toggle('hide', b.dataset.f !== 'All' && f.dataset.cat !== b.dataset.f));
  }));
  const vis = () => figs.filter(f => !f.classList.contains('hide'));
  const show = i => { const list = vis(); cur = (i + list.length) % list.length; const f = list[cur]; const media = f.querySelector('img,svg').cloneNode(true); lbin.replaceChildren(media); const p = document.createElement('p'); p.textContent = f.querySelector('figcaption').firstChild.textContent; lbin.append(p); lb.classList.add('on'); };
  figs.forEach(f => { f.addEventListener('click', () => show(vis().indexOf(f))); f.addEventListener('keydown', e => { if (e.key === 'Enter') show(vis().indexOf(f)); }); });
  lb.querySelector('.x').addEventListener('click', () => lb.classList.remove('on'));
  lb.querySelector('.pv').addEventListener('click', () => show(cur - 1));
  lb.querySelector('.nx').addEventListener('click', () => show(cur + 1));
  lb.addEventListener('click', e => { if (e.target === lb) lb.classList.remove('on'); });
  addEventListener('keydown', e => { if (!lb.classList.contains('on')) return; if (e.key === 'Escape') lb.classList.remove('on'); if (e.key === 'ArrowLeft') show(cur - 1); if (e.key === 'ArrowRight') show(cur + 1); });
}

// BMI
if ($('#bmi')) {
  const calc = () => {
    const h = +$('#b-h').value / 100, w = +$('#b-w').value;
    if (!h || !w) return;
    const b = w / (h * h), c = b < 18.5 ? 'Underweight' : b < 25 ? 'Normal' : b < 30 ? 'Overweight' : 'Obese';
    $('#b-v').textContent = b.toFixed(1); $('#b-c').textContent = '· ' + c;
    $('#b-m').style.left = Math.min(98, Math.max(0, (b - 10) / 30 * 100)) + '%';
    $('#b-wa').href = wa(BR.b1.wa, `Hi Flexfinity Gym, my BMI is ${b.toFixed(1)} (${c}). Height ${$('#b-h').value} cm, weight ${w} kg. Please guide me.`);
  };
  ['#b-h', '#b-w'].forEach(s => $(s).addEventListener('input', calc)); calc();
}
// calories (Mifflin-St Jeor)
if ($('#calories')) {
  const calc = () => {
    const s = $('#c-sex').value, a = +$('#c-age').value, h = +$('#c-h').value, w = +$('#c-w').value, f = +$('#c-act').value;
    if (!a || !h || !w) return;
    const bmr = 10 * w + 6.25 * h - 5 * a + (s === 'm' ? 5 : -161), tdee = Math.round(bmr * f / 10) * 10;
    const rows = [['Fat loss', tdee - 400], ['Maintain', tdee], ['Muscle gain', tdee + 300]];
    $('#c-out').innerHTML = rows.map(([k, v]) => `<div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid #dfe5f5"><span>${k}</span><strong>${v} kcal/day</strong></div>`).join('');
  };
  ['#c-sex', '#c-age', '#c-h', '#c-w', '#c-act'].forEach(s => $(s).addEventListener('input', calc)); calc();
}
// program finder
if ($('#finder')) {
  const ans = {};
  const SV = { pt: ['Personal Training', 'personal-training'], st: ['Strength Training', 'strength-training'], cd: ['Cardio Zone', 'cardio-zone'], fl: ['Floor Workout', 'floor-workout'], zu: ['Zumba Studio', 'zumba'], yo: ['Yoga Studio', 'yoga'], di: ['Diet Consultation', 'diet-consultation'], bi: ['BIA Body Analysis', 'bia-body-analysis'], sb: ['Steam Bath', 'steam-bath'], ib: ['Ice Bath', 'ice-bath'], mc: ['Massage Chair', 'massage-chair'] };
  const pick = () => {
    if (!ans.goal || !ans.exp || !ans.like) return;
    const set = new Set();
    ({ fat: ['cd', 'di', 'bi', 'fl'], muscle: ['st', 'di', 'bi'], fit: ['fl', 'cd', 'st'], relax: ['yo', 'sb', 'mc', 'ib'] })[ans.goal].forEach(x => set.add(x));
    if (ans.exp === 'new' || ans.like === 'guided') set.add('pt');
    if (ans.like === 'group') { set.add(ans.goal === 'relax' ? 'yo' : 'zu'); }
    const list = [...set].slice(0, 5).map(k => SV[k]);
    const out = $('#pf-out');
    out.innerHTML = '<strong>Suggested for you:</strong><ul style="margin:8px 0 12px;padding-left:1.2em"></ul>';
    const ul = out.querySelector('ul');
    list.forEach(([n, s]) => { const li = document.createElement('li'), a = document.createElement('a'); a.href = 'services/' + s + '.html'; a.textContent = n; li.append(a); ul.append(li); });
    const a = document.createElement('a'); a.className = 'btn btn-wa'; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Ask about this plan on WhatsApp';
    a.href = wa(BR.b1.wa, 'Hi Flexfinity Gym, the program finder suggested: ' + list.map(x => x[0]).join(', ') + '. Please guide me.');
    out.append(a);
  };
  $$('#finder .chips').forEach(g => g.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    g.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); ans[g.dataset.q] = b.dataset.v; pick();
  }));
}
// open tool from hash
if (location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t) setTimeout(() => t.scrollIntoView({ behavior: 'smooth' }), 300); }
}
