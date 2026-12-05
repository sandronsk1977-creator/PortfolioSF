// Tela de carregamento: progresso curto com cara de terminal antes de liberar a montagem da página.
// Devolve uma Promise que resolve quando o painel sai da frente — aí o enxame pode começar.
const DURACAO = 7000; // ms de progresso (o fade de saída corre depois, no CSS)
const SAIDA = 560;    // ms do fade, com folga sobre a transição de .loader--fim

const ETAPAS = [
  { ate: 0.16, status: 'verificando módulos', log: '> boot: infraestrutura, redes, cybersec' },
  { ate: 0.38, status: 'carregando interface', log: '> assets: fontes e estilos ok' },
  { ate: 0.60, status: 'compilando seções', log: '> build: seções compiladas' },
  { ate: 0.80, status: 'calibrando agentes', log: '> enxame: cursores calibrados' },
  { ate: 0.94, status: 'abrindo portfólio', log: '> render: pronto para montar' },
  { ate: 1, status: 'concluído', log: '> sistema online' },
];

const suave = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const pct = (n) => String(Math.round(n)).padStart(3, '0') + '%';

export function loader() {
  const tela = document.getElementById('loader');
  const barra = document.getElementById('loaderBarra');
  const numero = document.getElementById('loaderPct');
  const status = document.getElementById('loaderStatus');
  const log = document.getElementById('loaderLog');
  if (!tela || !barra || !numero || !status || !log) return Promise.resolve();

  const raiz = document.documentElement;
  const anterior = raiz.style.overflow;
  raiz.style.overflow = 'hidden';
  window.__loaderAtivo = true;

  let etapaAtual = -1;
  let terminou = false;
  let relogio = 0;

  const inicio = performance.now();

  return new Promise((resolve) => {
    function finalizar() {
      if (terminou) return;
      terminou = true;
      clearInterval(relogio);

      barra.style.width = '100%';
      numero.textContent = pct(100);
      status.textContent = 'concluído';
      log.textContent = '> sistema online';
      tela.classList.add('loader--fim');
      setTimeout(() => {
        tela.hidden = true;
        raiz.style.overflow = anterior;
        window.__loaderAtivo = false;
        resolve();
      }, SAIDA);
    }

    function passo() {
      const t = Math.min(1, (performance.now() - inicio) / DURACAO);
      // curva suave + micro-oscilação quantizada: o número sobe em degraus, como leitura de sistema
      const ruido = Math.sin(t * 47) * 0.8 + Math.sin(t * 113) * 0.4;
      const valor = Math.min(100, Math.max(0, suave(t) * 100 + ruido));
      barra.style.width = valor.toFixed(1) + '%';
      numero.textContent = pct(valor);

      let i = 0;
      while (i < ETAPAS.length - 1 && t >= ETAPAS[i].ate) i += 1;
      if (i !== etapaAtual) {
        etapaAtual = i;
        status.textContent = ETAPAS[i].status;
        log.textContent = ETAPAS[i].log;
      }

      if (t >= 1) finalizar();
    }

    // setInterval em vez de requestAnimationFrame: a tela de carregamento não pode ficar presa
    // quando a aba abre em segundo plano (o rAF pausa, timers só desaceleram).
    passo();
    relogio = setInterval(passo, 16);
  });
}
