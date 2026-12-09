import { autorizarAdicao } from './autorizacao-estante.js';

/*apresentação dinâmica do livro*/

document.addEventListener('DOMContentLoaded', () => {
  // LER O IDENTIFICADOR PRESENTE NA URL
  const parametros = new URLSearchParams(window.location.search);
  const idLivro = parametros.get('livro') || 'dom-casmurro';

  // ACESSAR O CATÁLOGO COMPARTILHADO
  const catalogo = window.LPF_LIVROS;

  if (!catalogo || !Object.prototype.hasOwnProperty.call(catalogo, idLivro)) {
    const card = document.querySelector('.apresentacao-card');
    const inferior = document.querySelector('.apresentacao-inferior');

    if (card) card.style.display = 'none';
    if (inferior) inferior.style.display = 'none';

    const mensagem = document.createElement('p');
    mensagem.textContent =
      'Livro não encontrado. Volte para Descobrir e escolha outra obra.';

    document.querySelector('.apresentacao-main').appendChild(mensagem);

    return;
  }

  const livro = catalogo[idLivro];

  // ATUALIZAR TÍTULO E AUTOR
  document.querySelector('#apresentacaoTitulo').textContent = livro.titulo;

  document.querySelector('#apresentacaoAutor').textContent = livro.autor;

  // ATUALIZAR CAPA
  const capa = document.querySelector('#apresentacaoCapa');

  capa.src = livro.capa;
  capa.alt = `Capa do livro ${livro.titulo}`;

  // ATUALIZAR INFORMAÇÕES
  document.querySelector('#apresentacaoGenero').textContent = livro.genero;

  document.querySelector('#apresentacaoAno').textContent = livro.ano;

  const totalPaginas = livro.totalPaginas;

  document.querySelector('#apresentacaoPaginas').textContent =
    Number.isInteger(totalPaginas) && totalPaginas > 0
      ? `${totalPaginas} páginas`
      : 'Não informado';

  document.querySelector('.apresentacao-etiqueta').textContent = livro.etiqueta;

  document.querySelector('.detalhe-item small').textContent = livro.subgenero;

  // ATUALIZAR DESCRIÇÃO E SINOPSE
  document.querySelector('.apresentacao-descricao').textContent =
    livro.descricao;

  document.querySelector('#sinopseLivro').textContent = livro.sinopse;

  // ATUALIZAR TÍTULO DA ABA DO NAVEGADOR
  document.title = `${livro.titulo} | LPF`;

  /*add na minha estante*/

  const botaoAdicionar = document.querySelector('#adicionarEstante');
  const textoAdicionar = document.querySelector('#textoAdicionarEstante');
  const irParaEstante = document.querySelector('#irParaEstante');
  const avisoEstante = document.querySelector('.apresentacao-aviso');

  if (botaoAdicionar && textoAdicionar && irParaEstante && avisoEstante) {
    const textoOriginal = textoAdicionar.textContent;
    const iconeAdicionar = botaoAdicionar.querySelector('[aria-hidden]');
    const avisoOriginal = avisoEstante.textContent;
    const roleOriginal = avisoEstante.getAttribute('role');

    let auth = null;
    let uidExibido = null;
    let sessaoInicializada = false;
    let operacaoEmAndamento = false;
    let livroSalvo = false;

    // ATUALIZAR O BOTÃO CONFORME A CONTA AUTENTICADA
    function atualizarBotaoEstante() {
      livroSalvo = Boolean(
        uidExibido &&
        auth.currentUser?.uid === uidExibido &&
        window.LPF_ESTANTE.buscar(idLivro),
      );

      botaoAdicionar.disabled =
        !sessaoInicializada || operacaoEmAndamento || livroSalvo;

      irParaEstante.hidden = !livroSalvo;
      iconeAdicionar.hidden = livroSalvo;
      textoAdicionar.textContent = livroSalvo
        ? 'Livro já está na Minha Estante'
        : textoOriginal;

      avisoEstante.textContent = livroSalvo
        ? 'Este livro já foi adicionado à sua estante.'
        : avisoOriginal;

      avisoEstante.classList.remove('aviso-limite');

      if (roleOriginal === null) {
        avisoEstante.removeAttribute('role');
      } else {
        avisoEstante.setAttribute('role', roleOriginal);
      }
    }

    window.addEventListener('pageshow', (evento) => {
      if (evento.persisted && sessaoInicializada) atualizarBotaoEstante();
    });

    // CARREGAR A AUTENTICAÇÃO SEM BLOQUEAR O CATÁLOGO
    async function iniciarAutenticacaoEstante() {
      try {
        const moduloFirebase = await import('./firebase-config.js');

        await import('./estante.js');

        auth = moduloFirebase.auth;

        // MONITORAR LOGIN, LOGOUT E TROCAS DE CONTA
        auth.onAuthStateChanged((usuario) => {
          uidExibido = usuario?.uid ?? null;
          sessaoInicializada = true;

          atualizarBotaoEstante();
        });
      } catch (erro) {
        console.error(
          'Não foi possível inicializar a autenticação:',
          erro.code || erro.name,
        );

        botaoAdicionar.disabled = true;

        avisoEstante.textContent =
          'A Minha Estante está temporariamente indisponível. Recarregue a página para tentar novamente.';
      }
    }

    iniciarAutenticacaoEstante();

    // ADICIONAR LIVRO À ESTANTE
    botaoAdicionar.addEventListener('click', async () => {
      if (!sessaoInicializada || operacaoEmAndamento || livroSalvo) {
        return;
      }

      const uid = uidExibido;

      operacaoEmAndamento = true;
      botaoAdicionar.disabled = true;

      try {
        if (!(await autorizarAdicao(botaoAdicionar))) return;

        // GARANTIR QUE A CONTA NÃO MUDOU
        if (!uid || uid !== uidExibido || auth.currentUser?.uid !== uid) {
          return;
        }

        const resultado = window.LPF_ESTANTE.adicionar(idLivro);

        if (!resultado.sucesso) {
          avisoEstante.textContent = resultado.mensagem;

          if (resultado.codigo === 'LIMITE_ATINGIDO') {
            avisoEstante.classList.add('aviso-limite');
            avisoEstante.setAttribute('role', 'alert');

            const linkEstante = document.createElement('a');
            linkEstante.href = 'MinhaEstante.html';
            linkEstante.textContent = 'Ir para Minha Estante';

            avisoEstante.appendChild(linkEstante);
          }

          return;
        }

        atualizarBotaoEstante();

        if (resultado.adicionado) {
          avisoEstante.textContent = resultado.mensagem;
        }
      } finally {
        operacaoEmAndamento = false;

        botaoAdicionar.disabled = !sessaoInicializada || livroSalvo;
      }
    });
  }
});
