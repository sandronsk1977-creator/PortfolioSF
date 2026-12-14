// Consentimento de cookies (LGPD/ANPD) + Google Consent Mode v2.
// O bloco do <head> já nasce com analytics/ads negados; este módulo mostra o banner,
// grava a escolha em sf_portfolio_consent e atualiza o gtag quando ela é feita ou revisada.
export const CHAVE_CONSENTIMENTO = 'sf_portfolio_consent';
const EVENTO = 'sf:consentimento';

export function consentimentoAtual() {
  try { return localStorage.getItem(CHAVE_CONSENTIMENTO); } catch { return null; }
}

export function aoMudarConsentimento(fn) {
  addEventListener(EVENTO, (e) => fn(e.detail));
}

function aplicarGtag(escolha) {
  if (typeof window.gtag !== 'function') return;
  window.gtag('consent', 'update', {
    'analytics_storage': escolha,
    'ad_storage': 'denied',
    'ad_user_data': 'denied',
    'ad_personalization': 'denied',
  });
}

function registrar(escolha) {
  try { localStorage.setItem(CHAVE_CONSENTIMENTO, escolha); } catch {}
  aplicarGtag(escolha);
  dispatchEvent(new CustomEvent(EVENTO, { detail: escolha }));
}

function criarBanner() {
  const el = document.createElement('section');
  el.className = 'consentimento';
  el.hidden = true;
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'false');
  el.setAttribute('aria-labelledby', 'consentimento-titulo');
  el.setAttribute('aria-describedby', 'consentimento-texto');
  el.innerHTML = `
    <p class="consentimento__topo"><span class="consentimento__ponto" aria-hidden="true"></span>Privacidade · LGPD</p>
    <h2 class="consentimento__titulo" id="consentimento-titulo">Cookies analíticos</h2>
    <p class="consentimento__texto" id="consentimento-texto">Só ativo o Google Analytics 4 com a sua autorização, para entender os acessos e melhorar o site. Nenhum cookie analítico é gravado antes da sua escolha. <button class="consentimento__mais" type="button" data-privacidade>Saiba mais</button></p>
    <div class="consentimento__acoes">
      <button class="consentimento__btn" type="button" data-recusar>Recusar</button>
      <button class="consentimento__btn" type="button" data-aceitar>Aceitar</button>
    </div>`;
  document.body.append(el);
  return el;
}

export function consentimento() {
  const banner = criarBanner();
  const dialogo = document.querySelector('[data-privacidade-dialog]');
  let fechando = 0;

  const esconder = () => {
    banner.classList.remove('consentimento--visivel');
    fechando = setTimeout(() => { banner.hidden = true; }, 260);
  };

  const mostrar = () => {
    clearTimeout(fechando);
    banner.hidden = false;
    requestAnimationFrame(() => banner.classList.add('consentimento--visivel'));
  };

  const abrirDialogo = () => {
    if (!dialogo) return;
    if (typeof dialogo.showModal === 'function') dialogo.showModal();
    else dialogo.setAttribute('open', '');
  };

  const fecharDialogo = () => {
    if (!dialogo) return;
    if (typeof dialogo.close === 'function') dialogo.close();
    else dialogo.removeAttribute('open');
  };

  banner.querySelector('[data-recusar]').addEventListener('click', () => {
    registrar('denied');
    esconder();
  });
  banner.querySelector('[data-aceitar]').addEventListener('click', () => {
    registrar('granted');
    esconder();
  });

  // Rodapé e "Saiba mais" abrem o aviso; revisar traz o banner de volta.
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-privacidade]')) {
      e.preventDefault();
      abrirDialogo();
    } else if (e.target.closest('[data-fechar-privacidade]')) {
      e.preventDefault();
      fecharDialogo();
    } else if (e.target.closest('[data-revisar-cookies]')) {
      e.preventDefault();
      fecharDialogo();
      mostrar();
    }
  });

  // clique no fundo escuro fecha o modal (o <dialog> nativo já fecha no Esc)
  if (dialogo) {
    dialogo.addEventListener('click', (e) => {
      const r = dialogo.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) fecharDialogo();
    });
  }

  // sem escolha salva, o banner aparece; com escolha, só pelo rodapé "Privacidade & Cookies"
  if (!consentimentoAtual()) mostrar();
}
