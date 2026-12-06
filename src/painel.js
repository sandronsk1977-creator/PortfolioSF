const TOPIC = 'sf-portfolio-acessos-7k3m9p2x-2026';
const NTFY = 'https://ntfy.sh';
const SENHA = 'sandro2026'; // troque se quiser

const gate = document.getElementById('gate');
const panel = document.getElementById('panel');
const senha = document.getElementById('senha');
const entrar = document.getElementById('entrar');
const gateMsg = document.getElementById('gateMsg');
const tbody = document.getElementById('tbody');
const countEl = document.getElementById('count');
const conn = document.getElementById('conn');
const dot = document.getElementById('dot');
let es = null;
let count = 0;

function setConn(ok, text) { conn.textContent = text; dot.classList.toggle('on', !!ok); }

function addRow(d) {
  const empty = document.getElementById('empty');
  if (empty) empty.remove();
  const tr = document.createElement('tr');
  const gps = (d.lat !== '' && d.lng !== '' && d.lat != null && d.lng != null)
    ? `<a href="https://www.google.com/maps?q=${encodeURIComponent(d.lat)},${encodeURIComponent(d.lng)}" target="_blank" rel="noopener" style="color:#7fd0ff">${Number(d.lat).toFixed(4)}, ${Number(d.lng).toFixed(4)}</a>`
    : '<span class="muted">-</span>';
  const cidade = [d.cidade, d.regiao, d.pais].filter(Boolean).join(' / ') || '-';
  const cols = [
    ['Data/hora', d.dataHora || '-'],
    ['Cidade', cidade],
    ['IP', d.ip || '-'],
    ['Dispositivo', d.dispositivo || '-'],
    ['GPS', gps],
    ['Fonte', d.fonte || '-'],
  ];
  for (const [label, val] of cols) {
    const td = document.createElement('td');
    td.setAttribute('data-l', label);
    if (label === 'GPS') td.innerHTML = val; else td.textContent = val;
    tr.appendChild(td);
  }
  tbody.prepend(tr);
  count++;
  countEl.textContent = String(count);
}

function conectar() {
  if (es) es.close();
  setConn(false, 'Conectando...');
  es = new EventSource(`${NTFY}/${TOPIC}/sse`);
  es.onopen = () => setConn(true, 'Ao vivo');
  es.onerror = () => setConn(false, 'Reconectando...');
  es.onmessage = (e) => {
    try {
      const msg = JSON.parse(e.data);
      if (!msg || msg.event !== 'message') return;
      const payload = JSON.parse(msg.message);
      if (payload && (payload.dataHora || payload.ip || payload.cidade || payload.dispositivo)) addRow(payload);
    } catch {}
  };
}

function abrir() {
  gate.hidden = true;
  panel.hidden = false;
  sessionStorage.setItem('painel_ok', '1');
  conectar();
}

entrar.addEventListener('click', () => {
  if (senha.value === SENHA) abrir();
  else { gateMsg.textContent = 'Senha incorreta.'; gateMsg.className = 'status err'; }
});
senha.addEventListener('keydown', (e) => { if (e.key === 'Enter') entrar.click(); });
document.getElementById('limpar').addEventListener('click', () => {
  tbody.innerHTML = '<tr><td colspan="6" class="empty" id="empty">Aguardando acessos em tempo real...</td></tr>';
  count = 0;
  countEl.textContent = '0';
});
document.getElementById('sair').addEventListener('click', () => {
  sessionStorage.removeItem('painel_ok');
  if (es) es.close();
  panel.hidden = true;
  gate.hidden = false;
  senha.value = '';
  gateMsg.textContent = 'Digite a senha para abrir o painel.';
  gateMsg.className = 'status';
  setConn(false, 'Desconectado');
});

if (sessionStorage.getItem('painel_ok') === '1') abrir();
