import './estante.js';
import { auth } from './firebase-config.js';
import { edicaoDigital, progressoDigitalDoLivro } from './edicoes-leitura.js';

const campo = id => document.getElementById(id);
const idLivro = new URLSearchParams(location.search).get('id');
const estante = window.LPF_ESTANTE;
const edicao = edicaoDigital(idLivro);
const leitor = campo('leitor');
const areaLeitura = campo('areaLeitura');
const acesso = campo('estadoAcesso');
const aviso = campo('estadoLeitura');
const sumario = campo('listaCapitulos');
const temas = document.querySelectorAll('.tema-btn');
let uid = null;
let paginas = [];
let capitulos = [];
let estado;
let tamanho = 18;

function paginar(texto) {
  const paginasDigitais = [];
  const capitulosDigitais = [];

  for (const capitulo of texto) {
    const indice = capitulosDigitais.length;
    capitulosDigitais.push({ capitulo, inicio: paginasDigitais.length });
    let paragrafos = [];
    let tamanhoPagina = 0;
    for (const paragrafo of capitulo.paragrafos) {
      if (paragrafos.length && tamanhoPagina + paragrafo.length > 1900) {
        paginasDigitais.push({ indice, paragrafos });
        paragrafos = [];
        tamanhoPagina = 0;
      }
      paragrafos.push(paragrafo);
      tamanhoPagina += paragrafo.length;
    }
    paginasDigitais.push({ indice, paragrafos });
  }

  return { paginasDigitais, capitulosDigitais };
}

function ocultar(mensagem) {
  leitor.hidden = true;
  acesso.hidden = false;
  acesso.textContent = mensagem;
}

function registroAutorizado() {
  if (!uid || auth.currentUser?.uid !== uid) return null;
  const registro = estante.buscar(idLivro);
  return registro?.origem === 'catalogo' ? registro : null;
}

function exibirMarcadores() {
  const lista = campo('listaMarcadores');
  lista.replaceChildren();
  for (const indice of estado.marcadores.filter(posicao => paginas[posicao]).sort((a, b) => a - b)) {
    const item = document.createElement('li');
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.className = 'cap-btn marcador';
    botao.textContent = 'Página digital ' + (indice + 1);
    botao.addEventListener('click', () => alterar('abrir', indice));
    item.append(botao);
    lista.append(item);
  }
  if (!lista.children.length) {
    const vazio = document.createElement('li');
    vazio.textContent = 'Nenhum marcador.';
    lista.append(vazio);
  }
}

function exibirPagina() {
  const pagina = paginas[estado.pagina];
  const capitulo = capitulos[pagina.indice].capitulo;
  const lida = estado.lidas.includes(estado.pagina);
  const marcada = estado.marcadores.includes(estado.pagina);
  const { paginasLidas: lidas } = progressoDigitalDoLivro({ id: idLivro, origem: 'catalogo', leituraDigital: estado });
  sumario.value = String(pagina.indice);
  campo('tituloCapitulo').textContent = capitulo.numero + ' — ' + capitulo.titulo;
  campo('paragrafosLivro').replaceChildren(...pagina.paragrafos.map(texto => {
    const paragrafo = document.createElement('p');
    paragrafo.textContent = texto;
    return paragrafo;
  }));
  campo('paginaLabel').textContent = 'Página digital ' + (estado.pagina + 1) + ' de ' + paginas.length;
  campo('barraProgresso').max = paginas.length;
  campo('barraProgresso').value = lidas;
  campo('porcentagemLabel').textContent = Math.round(100 * lidas / paginas.length) + '%';
  campo('btnAnterior').disabled = estado.pagina === 0;
  campo('btnProximo').disabled = estado.pagina === paginas.length - 1;
  campo('confirmarPagina').disabled = lida;
  campo('confirmarPagina').textContent = lida ? 'Página registrada como lida' : 'Marcar página como lida';
  campo('btnMarcadorTopo').setAttribute('aria-pressed', String(marcada));
  campo('btnMarcadorTopo').textContent = marcada ? 'Remover marcador' : 'Marcar página';
  exibirMarcadores();
  // Se estiver em tela cheia, volta pro topo ao trocar de página
  if (document.fullscreenElement === areaLeitura) {
    areaLeitura.scrollTop = 0;
  }
}

function alterar(acao, indice = estado?.pagina) {
  if (!registroAutorizado()) {
    ocultar('Entre na sua conta e confirme que o livro está na sua estante.');
    return;
  }
  if (!paginas[indice]) return;

  const resultado = estante.atualizarLeituraDigital(idLivro, edicao.id, acao, indice);
  aviso.textContent = resultado.sucesso ? '' : resultado.mensagem;
  if (!resultado.sucesso) {
    sumario.value = String(paginas[estado.pagina].indice);
    return;
  }

  estado = resultado.estado;
  exibirPagina();
  if (acao === 'abrir') campo('tituloCapitulo').focus();
  if (acao === 'ler') aviso.textContent = 'Página registrada como lida na Minha Estante.';
}

campo('btnAnterior').onclick = () => alterar('abrir', estado.pagina - 1);
campo('btnProximo').onclick = () => alterar('abrir', estado.pagina + 1);
campo('btnMarcadorTopo').onclick = () => alterar('marcar');
campo('confirmarPagina').onclick = () => alterar('ler');
sumario.onchange = () => alterar('abrir', capitulos[Number(sumario.value)].inicio);

function ajustarFonte(delta) {
  tamanho = Math.max(14, Math.min(32, tamanho + delta));
  campo('textoLivro').style.fontSize = tamanho + 'px';
  campo('btnDiminuir').disabled = tamanho === 14;
  campo('btnAumentar').disabled = tamanho === 32;
}

campo('btnDiminuir').onclick = () => ajustarFonte(-2);
campo('btnAumentar').onclick = () => ajustarFonte(2);

function aplicarTema(tema) {
  campo('areaLeitura').dataset.tema = tema;
  temas.forEach(botao => botao.setAttribute('aria-pressed', String(botao.dataset.tema === tema)));
}
temas.forEach(botao => botao.onclick = () => aplicarTema(botao.dataset.tema));

// ===== TELA CHEIA SÓ NO MEIO + COM ROLAGEM =====
const telaCheia = campo('btnTelaCheia');
telaCheia.disabled = !document.fullscreenEnabled;

telaCheia.onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await areaLeitura.requestFullscreen();
  } catch {
    aviso.textContent = 'Não foi possível abrir a tela cheia.';
  }
};

// Cria o botão de sair se ele não existir no HTML - assim não dá erro de null
let btnSair = campo('btnSairTelaCheia');
if (!btnSair) {
  btnSair = document.createElement('button');
  btnSair.id = 'btnSairTelaCheia';
  btnSair.type = 'button';
  btnSair.textContent = '✕ Sair da tela cheia';
  areaLeitura.prepend(btnSair);
}
btnSair.onclick = async () => {
  if (document.fullscreenElement) await document.exitFullscreen();
};

document.addEventListener('fullscreenchange', () => {
  const ativa = document.fullscreenElement === areaLeitura;
  telaCheia.setAttribute('aria-pressed', String(ativa));
  telaCheia.textContent = ativa ? 'Sair da tela cheia' : '⛶ Tela cheia';
  if (ativa) {
    areaLeitura.scrollTop = 0;
  }
});

let carregamento = 0;

auth.onAuthStateChanged(async usuario => {
  const revisao = ++carregamento;
  uid = usuario?.uid ?? null;
  estado = undefined;
  document.title = 'Leitura | LPF';
  campo('voltarLeitura').href = './MinhaEstante.html';
  campo('voltarLeitura').textContent = '← Voltar à Minha Estante';
  if (document.fullscreenElement === areaLeitura) {
    document.exitFullscreen().catch(() => {});
  }
  campo('paragrafosLivro').replaceChildren();
  campo('listaMarcadores').replaceChildren();
  aviso.textContent = '';

  if (!uid) {
    ocultar('Entre na sua conta para acessar a leitura pela Minha Estante.');
    return;
  }
  if (!edicao) {
    ocultar('Texto integral indisponível para este livro.');
    return;
  }
  if (!registroAutorizado()) {
    ocultar('Adicione o livro à sua estante antes de iniciar a leitura.');
    return;
  }

  ocultar('Carregando o texto integral…');
  try {
    const resposta = await fetch(edicao.url);
    if (!resposta.ok) throw new Error('Edição digital indisponível.');
    const texto = await resposta.json();
    if (revisao !== carregamento) return;
    const registro = registroAutorizado();
    if (!registro) {
      ocultar('O livro não está disponível para esta sessão.');
      return;
    }

    const { paginasDigitais, capitulosDigitais } = paginar(texto);
    if (paginasDigitais.length !== edicao.totalPaginas) throw new Error('Paginação digital inesperada.');
    paginas = paginasDigitais;
    capitulos = capitulosDigitais;
    estado = registro.leituraDigital?.edicao === edicao.id
      ? registro.leituraDigital
      : { pagina: 0, lidas: [], marcadores: [] };
    if (!paginas[estado.pagina]) estado.pagina = 0;

    const livro = window.LPF_LIVROS[idLivro];
    campo('tituloLivro').textContent = livro.titulo;
    campo('autorLivro').textContent = livro.autor;
    document.title = livro.titulo + ' | Leitura LPF';
    campo('voltarLeitura').href = 'detalhes-livros.html?id=' + encodeURIComponent(idLivro);
    campo('voltarLeitura').textContent = '← Voltar aos detalhes';
    sumario.replaceChildren(...capitulos.map(({ capitulo }, indice) =>
      new Option(capitulo.numero + ' — ' + capitulo.titulo, String(indice))
    ));
    tamanho = 18;
    ajustarFonte(0);
    aplicarTema('claro');
    exibirPagina();
    acesso.hidden = true;
    leitor.hidden = false;
  } catch (erro) {
    if (revisao !== carregamento) return;
    console.error('Falha ao carregar a edição digital:', erro);
    ocultar('Não foi possível carregar o texto. Recarregue para tentar novamente.');
  }
});