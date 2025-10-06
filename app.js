// app.js - front simples para http://localhost:8080/cotas
const API_BASE = 'http://localhost:8080/cotas'; // endpoint do backend

const els = {
  alerts: document.getElementById('alerts'),
  listLoading: document.getElementById('listLoading'),
  cotasTable: document.getElementById('cotasTable'),
  cotasTbody: document.getElementById('cotasTbody'),
  filterInput: document.getElementById('filterInput'),
  detailBox: document.getElementById('detailBox'),
  jsonRaw: document.getElementById('jsonRaw'),
  backBtn: document.getElementById('backBtn'),
  dId: document.getElementById('d-id'),
  dCota: document.getElementById('d-cota'),
  dGrupo: document.getElementById('d-grupo'),
  dVersao: document.getElementById('d-versao'),
  dNome: document.getElementById('d-nome'),
  detailNote: document.getElementById('detailNote')
};

function showAlert(type, msg, timeout=5000) {
  const id = 'a'+Math.random().toString(36).slice(2,8);
  const div = document.createElement('div');
  div.id = id;
  div.innerHTML = `<div class="alert alert-${type} alert-sm">${msg}</div>`;
  els.alerts.appendChild(div);
  setTimeout(()=>{ const e=document.getElementById(id); if(e) e.remove(); }, timeout);
}

function parseIdFromUrl() {
  const qp = new URLSearchParams(window.location.search);
  if (qp.has('id')) {
    const v = qp.get('id');
    if (v && !isNaN(Number(v))) return Number(v);
  }
  const parts = window.location.pathname.split('/').filter(Boolean);
  const idx = parts.findIndex(p => p.toLowerCase() === 'cotas');
  if (idx >= 0 && parts.length > idx + 1) {
    const maybe = parts[idx + 1];
    if (maybe && !isNaN(Number(maybe))) return Number(maybe);
  }
  return null;
}

async function fetchCotas() {
  setLoading(true);
  try {
    const res = await fetch(API_BASE);
    if (!res.ok) throw new Error(res.status + ' ' + res.statusText);
    const data = await res.json();
    renderList(Array.isArray(data) ? data : []);
  } catch (err) {
    showAlert('danger', 'Erro ao carregar lista: ' + err.message, 8000);
    console.error(err);
  } finally {
    setLoading(false);
  }
}

function setLoading(on) {
  els.listLoading.style.display = on ? 'block' : 'none';
  els.cotasTable.classList.toggle('d-none', on);
}

let cached = [];

function renderList(list) {
  cached = list;
  const tbody = els.cotasTbody;
  tbody.innerHTML = '';
  if (!list.length) {
    tbody.innerHTML = '<tr><td colspan="5" class="text-muted">Nenhuma cota</td></tr>';
    return;
  }
  for (const c of list) {
    const tr = document.createElement('tr');
    tr.className = 'clickable-row';
    tr.innerHTML = `<td>${c.id_cota ?? ''}</td><td>${c.cota ?? ''}</td><td>${escapeHtml(c.grupo ?? '')}</td><td>${c.versao ?? ''}</td><td>${escapeHtml(c.nome_consorciado ?? '')}</td>`;
    tr.addEventListener('click', () => {
      showDetail(c.id_cota);
      const u = new URL(window.location);
      u.searchParams.set('id', c.id_cota);
      history.replaceState({}, '', u.toString());
    });
    tbody.appendChild(tr);
  }
}

async function fetchCotaById(id) {
  try {
    const res = await fetch(API_BASE + '/' + encodeURIComponent(id));
    if (res.status === 404) {
      showAlert('warning', 'Cota não encontrada (404).');
      return null;
    }
    if (!res.ok) throw new Error(res.status + ' ' + res.statusText);
    return await res.json();
  } catch (err) {
    showAlert('danger', 'Erro ao buscar cota: ' + err.message, 6000);
    console.error(err);
    return null;
  }
}

async function showDetail(id) {
  els.detailNote.style.display = 'none';
  const data = await fetchCotaById(id);
  if (!data) return;
  els.dId.textContent = data.id_cota ?? '';
  els.dCota.textContent = data.cota ?? '';
  els.dGrupo.textContent = data.grupo ?? '';
  els.dVersao.textContent = data.versao ?? '';
  els.dNome.textContent = data.nome_consorciado ?? '';
  els.jsonRaw.textContent = JSON.stringify(data, null, 2);
  els.detailBox.classList.remove('d-none');
}

els.backBtn.addEventListener('click', () => {
  const u = new URL(window.location);
  u.searchParams.delete('id');
  history.replaceState({}, '', u.toString());
  els.detailBox.classList.add('d-none');
  if (!cached.length) fetchCotas();
});

els.filterInput.addEventListener('input', async (e) => {
  const q = (e.target.value || '').toLowerCase().trim();

  // Se o campo estiver vazio, recarrega toda a lista do servidor
  if (!q) {
    await fetchCotas();
    return;
  }

  // Caso contrário, filtra o cache atual
  const filtered = cached.filter(c => {
    return String(c.id_cota ?? '').includes(q)
      || String(c.cota ?? '').includes(q)
      || (c.grupo || '').toLowerCase().includes(q)
      || (c.nome_consorciado || '').toLowerCase().includes(q);
  });

  renderList(filtered);
});



function escapeHtml(s) {
  return String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#039;');
}

// Init
(async function init(){
  const id = parseIdFromUrl();
  if (id !== null) {
    const c = await fetchCotaById(id);
    if (c) {
      showDetail(id);
      // also fetch list in background
      fetchCotas();
      return;
    }
  }
  await fetchCotas();
})();
