// Rastreamento de acesso em tempo real (sem salvar log): envia para um canal ntfy.sh.
// O painel escuta o mesmo canal. Configure TOPIC com um nome difícil de adivinhar.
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
    if (d && d.success !== false) return { ip: d.ip || '', cidade: d.city || '', regiao: d.region || '', pais: d.country || '', lat: d.latitude ?? '', lng: d.longitude ?? '', fonte: 'ip' };
  } catch {}
  try {
    const d = await txt('https://ipapi.co/json/');
    if (d && !d.error) return { ip: d.ip || '', cidade: d.city || '', regiao: d.region || '', pais: d.country_name || '', lat: d.latitude ?? '', lng: d.longitude ?? '', fonte: 'ip' };
  } catch {}
  return { ip: '', cidade: '', regiao: '', pais: '', lat: '', lng: '', fonte: 'ip' };
}

function gps() {
  return new Promise((resolve) => {
    if (!('geolocation' in navigator)) return resolve(null);
    let done = false;
    const fim = (v) => { if (done) return; done = true; resolve(v); };
    const timer = setTimeout(() => fim(null), 6000);
    navigator.geolocation.getCurrentPosition(
      (p) => { clearTimeout(timer); fim({ lat: p.coords.latitude, lng: p.coords.longitude, precisao: p.coords.accuracy, fonte: 'gps' }); },
      () => { clearTimeout(timer); fim(null); },
      { enableHighAccuracy: true, timeout: 5000, maximumAge: 300000 }
    );
  });
}

async function cidadePorCoords(lat, lng) {
  try {
    const d = await txt(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lng)}&localityLanguage=pt`);
    return { cidade: d.city || d.locality || '', regiao: d.principalSubdivision || '', pais: d.countryName || '' };
  } catch { return { cidade: '', regiao: '', pais: '' }; }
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
  return { dispositivo: `${tipo} · ${so} · ${nav}`, userAgent: ua };
}

export async function rastrearAcesso() {
  try {
    const base = geoIP();
    const pos = gps(); // navegador mostra pedido de permissão (não dá para ocultar)
    const ip = await base;
    const g = await pos;
    let local = { cidade: ip.cidade, regiao: ip.regiao, pais: ip.pais };
    let lat = ip.lat; let lng = ip.lng; let fonte = ip.fonte || 'ip';
    if (g) {
      lat = g.lat; lng = g.lng; fonte = 'gps';
      const rev = await cidadePorCoords(g.lat, g.lng);
      local = { cidade: rev.cidade || ip.cidade, regiao: rev.regiao || ip.regiao, pais: rev.pais || ip.pais };
    }
    const dev = dispositivo();
    const payload = {
      dataHora: new Date().toLocaleString('pt-BR'),
      cidade: local.cidade || '',
      regiao: local.regiao || '',
      pais: local.pais || '',
      ip: ip.ip || '',
      dispositivo: dev.dispositivo,
      lat: lat ?? '',
      lng: lng ?? '',
      fonte,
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
