// Rastreamento de acesso em tempo real (sem salvar log): envia para um canal ntfy.sh.
// Coleta automática sem permissão: IP/cidade (via API), data/hora e dispositivo.
const TOPIC = 'sf-portfolio-acessos-7k3m9p2x-2026';
const NTFY = 'https://ntfy.sh';
const TIMEOUT = 8000;

const txt = async (url) => {
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), TIMEOUT);
  try {
    const r = await fetch(url, { signal: c.signal, cache: 'no-store' });
    if (!r.ok) throw new Error('http');
    return await r.json();
  } finally { clearTimeout(t); }
};

async function geoIP() {
  try {
    const d = await txt('https://ipwho.is/');
    if (d && d.success !== false) return { ip: d.ip || '', cidade: d.city || '', regiao: d.region || '', pais: d.country || '' };
  } catch {}
  try {
    const d = await txt('https://ipapi.co/json/');
    if (d && !d.error) return { ip: d.ip || '', cidade: d.city || '', regiao: d.region || '', pais: d.country_name || '' };
  } catch {}
  return { ip: '', cidade: '', regiao: '', pais: '' };
}

function dispositivo() {
  const ua = navigator.userAgent || '';
  let nav = 'Navegador';
  if (/Edg\//.test(ua)) nav = 'Edge';
  else if (/OPR\//.test(ua)) nav = 'Opera';
  else if (/Chrome\//.test(ua)) nav = 'Chrome';
  else if (/Safari\//.test(ua)) nav = 'Safari';
  else if (/Firefox\//.test(ua)) nav = 'Firefox';
  let so = 'Desconhecido';
  if (/Windows/.test(ua)) so = 'Windows';
  else if (/Android/.test(ua)) so = 'Android';
  else if (/iPhone|iPad|iPod/.test(ua)) so = 'iOS';
  else if (/Mac OS X/.test(ua)) so = 'macOS';
  else if (/Linux/.test(ua)) so = 'Linux';
  const tipo = /Mobi|Android|iPhone/.test(ua) ? 'Mobile' : 'Desktop';
  return { dispositivo: `${tipo} · ${so} · ${nav}` };
}

export async function rastrearAcesso() {
  try {
    const ip = await geoIP();
    const dev = dispositivo();
    const payload = {
      dataHora: new Date().toLocaleString('pt-BR'),
      cidade: ip.cidade || '',
      regiao: ip.regiao || '',
      pais: ip.pais || '',
      ip: ip.ip || '',
      dispositivo: dev.dispositivo,
      fonte: 'ip',
      pagina: location.href,
    };
    await fetch(`${NTFY}/${TOPIC}`, {
      method: 'POST',
      headers: { 'Title': 'Acesso portfolio' },
      body: JSON.stringify(payload),
      keepalive: true,
    }).catch(() => {});
  } catch {
    // silencioso
  }
}
