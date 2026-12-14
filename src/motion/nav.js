// Nav: fundo mais fechado depois do topo; o link da seção que está na tela ganha o ponto vermelho. Enquanto a página
// rola, o hover não acende (html.rolando), para o cursor parado não selecionar o que passa por baixo dele.
// Na página de Auditoria, os links de seção voltam para a home e o item "Auditoria Web" fica ativo.
export function nav() {
  const el = document.querySelector('.nav');
  if (!el) return;
  const raiz = document.documentElement;
  const links = [...el.querySelectorAll('.nav__links a')];
  for (const a of links) {
    const p = document.createElement('i');
    p.className = 'nav__ponto';
    p.setAttribute('aria-hidden', 'true');
    a.prepend(p);
  }

  const paginaAuditoria = /(^|\/)auditoria\.html?$/.test(location.pathname);
  const hashDe = (href) => {
    if (!href) return '';
    if (href.startsWith('#')) return href;
    const m = href.match(/^\/?#(.+)$/) || href.match(/^\.\/index\.html#(.+)$/);
    return m ? `#${m[1]}` : '';
  };

  if (paginaAuditoria) {
    for (const a of links) {
      const on = a.dataset.navPagina === 'auditoria';
      a.classList.toggle('ativo', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    }
    const marca = el.querySelector('.nav__marca');
    if (marca) marca.setAttribute('href', './index.html#topo');
    const cta = el.querySelector('.nav__cta');
    if (cta) cta.setAttribute('href', '#diagnostico');

    const aoRolar = () => el.classList.toggle('rolou', scrollY > 24);
    addEventListener('scroll', aoRolar, { passive: true });
    aoRolar();
  } else {
    const pares = links
      .map((a) => {
        const hash = hashDe(a.getAttribute('href') || '');
        const secao = hash ? document.querySelector(hash) : null;
        return secao ? { a, hash, secao } : null;
      })
      .filter(Boolean);
    let t;
    const ativa = () => {
      const linha = innerHeight * 0.4;
      let atual = null;
      for (const p of pares) if (p.secao.getBoundingClientRect().top <= linha) atual = p.secao;
      pares.forEach((p) => {
        const on = !!atual && p.secao === atual;
        p.a.classList.toggle('ativo', on);
        if (on) p.a.setAttribute('aria-current', 'true'); else p.a.removeAttribute('aria-current');
      });
    };
    const aoRolar = () => {
      el.classList.toggle('rolou', scrollY > 24);
      raiz.classList.add('rolando');
      clearTimeout(t);
      t = setTimeout(() => raiz.classList.remove('rolando'), 140);
      ativa();
    };
    addEventListener('scroll', aoRolar, { passive: true });
    el.classList.toggle('rolou', scrollY > 24);
    ativa();
  }
}
