// Johnny's Blue Art
// Paintings are listed in products.json. To add, remove or mark one sold,
// edit that file; nothing in here needs to change.

const EMAIL = 'blueartjohnny@gmail.com';
const INSTAGRAM = 'https://instagram.com/johnnys_blue_art';

const money = n => '$' + Number(n).toLocaleString('en-US');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const mailto = p => `mailto:${EMAIL}?subject=${encodeURIComponent('Inquiry: ' + p.title)}`;

let byId = {};

function pieceEl(p) {
  const el = document.createElement('article');
  el.className = 'piece';
  el.id = 'piece-' + p.id;
  el.style.setProperty('--w', p.widthIn || 24);
  const sold = p.status !== 'available';
  el.innerHTML = `
    <button class="canvas" type="button" aria-label="View ${esc(p.title)}">
      <img src="${esc(p.image)}" alt="${esc(p.title)}, ${esc(p.medium.toLowerCase())}" loading="lazy">
    </button>
    <div class="label">
      <h3>${esc(p.title)}</h3>
      <p class="specs">${esc(p.medium)}<br>${esc(p.size)}, ${esc(p.year)}</p>
      <p class="price">${sold ? 'Sold' : money(p.priceUSD)}</p>
      <button type="button">View details</button>
    </div>`;
  el.querySelectorAll('button').forEach(b => b.addEventListener('click', () => openViewer(p.id)));
  return el;
}

function openViewer(id, push = true) {
  const p = byId[id];
  if (!p) return;
  const dlg = document.getElementById('viewer');
  const sold = p.status !== 'available';
  document.getElementById('viewerImages').innerHTML =
    [p.image, ...(p.gallery || [])].map(src => `<img src="${esc(src)}" alt="${esc(p.title)}" loading="lazy">`).join('');
  document.getElementById('viewerInfo').innerHTML = `
    <h2 id="viewerTitle">${esc(p.title)}</h2>
    <p class="specs">${esc(p.medium)}<br>${esc(p.size)}, ${esc(p.year)}</p>
    <p class="price">${sold ? 'Sold' : money(p.priceUSD)}</p>
    <p>${esc(p.description || '')}</p>
    <p>Original, one of one. No prints.</p>
    <div class="actions">
      ${sold ? '' : `<a class="btn" href="${mailto(p)}">Email me about this painting</a>`}
      ${!sold && p.paypal ? `<a class="btn quiet" href="${esc(p.paypal)}" target="_blank" rel="noopener">Pay with PayPal</a>` : ''}
      <a class="btn quiet" href="${INSTAGRAM}" target="_blank" rel="noopener">Message me on Instagram</a>
    </div>
    <p class="ship">${esc(p.shipping || '')}</p>
    ${p.sellSheet ? `<p class="ship"><a href="${esc(p.sellSheet)}" target="_blank" rel="noopener">Download the sell sheet (PDF)</a></p>` : ''}`;
  if (!dlg.open) dlg.showModal();
  dlg.scrollTop = 0;
  if (push) history.replaceState(null, '', '#' + id);
}

async function init() {
  let data;
  try {
    data = await (await fetch('products.json?v=2', { cache: 'no-cache' })).json();
  } catch (e) {
    document.querySelectorAll('.row').forEach(r => r.remove());
    document.querySelector('.intro').insertAdjacentHTML('beforeend',
      `<p>The paintings didn't load. Refresh the page, or email <a href="mailto:${EMAIL}">${EMAIL}</a>.</p>`);
    return;
  }
  data.products.forEach(p => { byId[p.id] = p; });

  document.querySelectorAll('[data-slot]').forEach(slot => {
    const p = byId[slot.dataset.slot];
    if (p) slot.replaceWith(pieceEl(p)); else slot.remove();
  });
  document.querySelectorAll('[data-row]').forEach(row => {
    const first = row.firstChild;
    row.dataset.row.split(',').forEach(id => { if (byId[id]) row.insertBefore(pieceEl(byId[id]), first); });
  });

  const grid = document.getElementById('earlierGrid');
  (data.earlier || []).forEach(src => {
    const img = document.createElement('img');
    img.src = src; img.alt = 'Earlier painting'; img.loading = 'lazy';
    grid.appendChild(img);
  });

  const dlg = document.getElementById('viewer');
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', () => {
    if (byId[location.hash.slice(1)]) history.replaceState(null, '', location.pathname + location.search);
  });

  // A link such as johnnysblueart.com/#fair-enough opens that painting.
  const openFromHash = () => { const id = location.hash.slice(1); if (byId[id]) openViewer(id, false); };
  window.addEventListener('hashchange', openFromHash);
  openFromHash();
}

document.addEventListener('DOMContentLoaded', init);
