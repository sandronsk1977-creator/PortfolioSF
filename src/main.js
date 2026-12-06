import '@fontsource/anton/400.css';
import '@fontsource-variable/caveat/wght.css';
import '@fontsource-variable/manrope/wght.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/enxame.css';
import './sections/nav.css';
import './sections/hero.css';
import './styles/secao.css';
import './sections/projetos.css';
import './sections/sobre.css';
import './sections/trajetoria.css';
import './sections/contato.css';
import './sections/barra.css';
import './styles/loader.css';
import './estilo.js';

import { nav } from './motion/nav.js';
import { barra } from './motion/barra.js';
import { enxame } from './motion/enxame.js';
import { interface_ } from './motion/interface.js';
import { loader } from './motion/loader.js';
import { rastrearAcesso } from './motion/rastreio.js';

nav();
interface_();
// a página só começa a montar depois que a tela de carregamento termina
rastrearAcesso();
loader().then(() => enxame(barra()));
