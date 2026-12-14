import '@fontsource/anton/400.css';
import '@fontsource-variable/manrope/wght.css';
import './styles/tokens.css';
import './styles/base.css';
import './sections/nav.css';
import './styles/secao.css';
import './sections/contato.css';
import './styles/consentimento.css';
import './sections/auditoria.css';
import './estilo.js';

import { nav } from './motion/nav.js';
import { consentimento } from './motion/consentimento.js';

nav();
consentimento();

const form = document.getElementById('form-diagnostico');
if (form) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const dados = new FormData(form);
    const url = String(dados.get('url') || '').trim();
    const contato = String(dados.get('contato') || '').trim();
    const mensagem = String(dados.get('mensagem') || '').trim();

    const linhas = [
      'Olá Sandro, gostaria de solicitar uma avaliação técnica para o site da minha empresa.',
      '',
      `URL do site: ${url}`,
      `Meu WhatsApp/E-mail: ${contato}`,
    ];
    if (mensagem) {
      linhas.push('', `O que quero avaliar: ${mensagem}`);
    }

    const texto = linhas.join('\n');
    const destino = `https://wa.me/5562984498565?text=${encodeURIComponent(texto)}`;
    window.open(destino, '_blank', 'noopener');
  });
}
