// common.js ($ and api helper) is loaded first.
let flights = [];
let editId = null;

const PLANE = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/></svg>';
const ICON_EDIT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>';
const ICON_DEL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/></svg>';

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const parse = s => new Date(s.replace(' ', 'T'));
const fmtDate = s => parse(s).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
const fmtTime = s => parse(s).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
const money = n => '৳' + Number(n).toLocaleString('en-IN');
const duration = (a, b) => {
  const m = Math.max(0, Math.round((parse(b) - parse(a)) / 60000));
  return Math.floor(m / 60) + 'h ' + (m % 60) + 'm';
};

// ---------- toast ----------
function toast(msg, type) {
  const t = document.createElement('div');
  t.className = 'toast' + (type === 'error' ? ' error' : '');
  t.textContent = msg;
  $('toasts').appendChild(t);
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 260); }, 2800);
}

// ---------- modal helpers ----------
function openModal(el) { el.classList.remove('closing'); el.hidden = false; }
function closeModal(el) {
  el.classList.add('closing');
  setTimeout(() => { el.hidden = true; el.classList.remove('closing'); }, 160);
}
document.querySelectorAll('.modal').forEach(m => {
  m.addEventListener('mousedown', e => { if (e.target === m) closeModal(m); }); // close when clicking outside the dialog
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') document.querySelectorAll('.modal').forEach(m => { if (!m.hidden) closeModal(m); });
});

function askConfirm(text) {
  return new Promise(resolve => {
    $('confirmText').textContent = text;
    openModal($('confirm'));
    const done = v => { closeModal($('confirm')); resolve(v); };
    $('confirmYes').onclick = () => done(true);
    $('confirmNo').onclick = () => done(false);
  });
}

// ---------- stats ----------
function countUp(el, to, format) {
  const start = performance.now(), dur = 700;
  const from = Number(el.dataset.v || 0);
  el.dataset.v = to;
  (function step(now) {
    const p = Math.min(1, (now - start) / dur);
    el.textContent = format(Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3))));
    if (p < 1) requestAnimationFrame(step);
  })(start);
}

function renderStats() {
  const seats = flights.reduce((a, f) => a + f.seats, 0);
  const avg = flights.length ? flights.reduce((a, f) => a + Number(f.price), 0) / flights.length : 0;
  countUp($('stFlights'), flights.length, String);
  countUp($('stSeats'), seats, n => n.toLocaleString('en-IN'));
  countUp($('stPrice'), avg, money);
}

// ---------- table ----------
function skeleton() {
  $('body').innerHTML = Array(4).fill('<tr class="skeleton">' + '<td><div></div></td>'.repeat(8) + '</tr>').join('');
}

function seatBadge(n) {
  if (n <= 0) return '<span class="badge out">Sold out</span>';
  if (n <= 20) return `<span class="badge low">${n} left</span>`;
  return `<span class="badge ok">${n}</span>`;
}

function render() {
  const q = $('search').value.toLowerCase();
  const rows = flights.filter(f =>
    [f.flight_number, f.airline, f.origin, f.destination].join(' ').toLowerCase().includes(q));
  $('body').innerHTML = rows.map((f, i) => `
    <tr style="--i:${i}">
      <td><span class="fno">${esc(f.flight_number)}</span></td>
      <td class="airline">${esc(f.airline)}</td>
      <td><div class="route"><span>${esc(f.origin)}</span>
        <span class="line">${PLANE}</span><span>${esc(f.destination)}<small>${duration(f.departure_time, f.arrival_time)}</small></span></div></td>
      <td class="when">${fmtDate(f.departure_time)}<small>${fmtTime(f.departure_time)}</small></td>
      <td class="when">${fmtDate(f.arrival_time)}<small>${fmtTime(f.arrival_time)}</small></td>
      <td class="price">${money(f.price)}</td>
      <td>${seatBadge(f.seats)}</td>
      <td class="actions">
        <button class="icon-btn" title="Edit" onclick="openForm(${f.id})">${ICON_EDIT}</button>
        <button class="icon-btn del" title="Delete" onclick="removeFlight(${f.id})">${ICON_DEL}</button>
      </td>
    </tr>`).join('') ||
    `<tr><td colspan="8"><div class="empty">${PLANE}<div>No flights found</div></div></td></tr>`;
}

async function load() {
  try { flights = await api('list'); }
  catch (e) { location.href = 'index.html'; return; }
  render();
  renderStats();
}

// ---------- add / edit ----------
function openForm(id) {
  editId = id || null;
  const f = flights.find(x => x.id == id) || {};
  $('formTitle').textContent = id ? 'Edit Flight' : 'Add Flight';
  $('fNum').value = f.flight_number || '';
  $('fAir').value = f.airline || '';
  $('fOri').value = f.origin || '';
  $('fDes').value = f.destination || '';
  $('fDep').value = f.departure_time ? f.departure_time.slice(0, 16).replace(' ', 'T') : '';
  $('fArr').value = f.arrival_time ? f.arrival_time.slice(0, 16).replace(' ', 'T') : '';
  $('fPrice').value = f.price ?? '';
  $('fSeats').value = f.seats ?? '';
  $('formErr').textContent = '';
  openModal($('modal'));
  setTimeout(() => $('fNum').focus(), 50);
}

async function removeFlight(id) {
  const f = flights.find(x => x.id == id);
  if (!await askConfirm(`${f.flight_number} (${f.origin} → ${f.destination}) will be permanently deleted.`)) return;
  try {
    await api('delete', { id });
    toast('Flight deleted');
    load();
  } catch (e) { toast(e.message, 'error'); }
}

$('addBtn').onclick = () => openForm();
$('cancelBtn').onclick = () => closeModal($('modal'));
$('search').oninput = render;

$('form').onsubmit = async e => {
  e.preventDefault();
  const data = {
    id: editId,
    flight_number: $('fNum').value, airline: $('fAir').value,
    origin: $('fOri').value, destination: $('fDes').value,
    departure_time: $('fDep').value, arrival_time: $('fArr').value,
    price: $('fPrice').value, seats: $('fSeats').value
  };
  const btn = $('saveBtn');
  btn.classList.add('loading');
  try {
    await api(editId ? 'update' : 'create', data);
    closeModal($('modal'));
    toast(editId ? 'Flight updated' : 'Flight added');
    load();
  } catch (err) { $('formErr').textContent = err.message; }
  btn.classList.remove('loading');
};

$('logoutBtn').onclick = async () => { await api('logout'); location.href = 'index.html'; };

// ---------- start ----------
skeleton();
api('me').then(r => {
  if (!r.user) { location.href = 'index.html'; return; }
  $('who').textContent = r.user.username;
  $('avatar').textContent = r.user.username[0];
  load();
});
