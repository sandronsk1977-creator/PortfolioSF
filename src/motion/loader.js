// Tela de carregamento: progresso curto com cara de SOC/NOC antes de liberar a montagem da página.
// Devolve uma Promise que resolve quando o painel sai da frente — aí o enxame pode começar.
const DURACAO = 3000; // ms de progresso (o fade de saída corre depois, no CSS)
const SAIDA = 560;    // ms do fade, com folga sobre a transição de .loader--fim

const ETAPAS = [
  { ate: 0.16, status: 'verificando módulos', log: '> boot: infraestrutura, redes, cybersec' },
  { ate: 0.32, status: 'monitoramento ativo', log: '> zabbix/grafana: coleta de métricas ok' },
  { ate: 0.50, status: 'varredura de segurança', log: '> cybersec: firewall e auth verificados' },
  { ate: 0.68, status: 'carregando interface', log: '> assets: fontes e estilos ok' },
  { ate: 0.84, status: 'calibrando agentes', log: '> automação: agentes e rotinas prontos' },
  { ate: 0.94, status: 'abrindo portfólio', log: '> render: pronto para montar' },
  { ate: 1, status: 'concluído', log: '> sistema online' },
];

const suave = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const pct = (n) => String(Math.round(n)).padStart(3, '0') + '%';
const hora = () => {
  const d = new Date();
  return [d.getHours(), d.getMinutes(), d.getSeconds()].map((v) => String(v).padStart(2, '0')).join(':');
};

export function loader() {
  const tela = document.getElementById('loader');
  const barra = document.getElementById('loaderBarra');
  const numero = document.getElementById('loaderPct');
  const status = document.getElementById('loaderStatus');
  const log = document.getElementById('loaderLog');
  const relogioEl = document.getElementById('loaderTime');
  if (!tela || !barra || !numero || !status || !log) return Promise.resolve();

  const raiz = document.documentElement;
  const anterior = raiz.style.overflow;
  raiz.style.overflow = 'hidden';
  window.__loaderAtivo = true;

  let etapaAtual = -1;
  let terminou = false;
  let relogio = 0;

  const inicio = performance.now();
  if (relogioEl) relogioEl.textContent = hora();

  return new Promise((resolve) => {
    function finalizar() {
      if (terminou) return;
      terminou = true;
      clearInterval(relogio);

      barra.style.width = '100%';
      numero.textContent = pct(100);
      status.textContent = 'concluído';
      log.textContent = '> sistema online';
      if (relogioEl) relogioEl.textContent = hora();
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
      if (relogioEl) relogioEl.textContent = hora();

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
