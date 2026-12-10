import { auth } from './firebase-config.js';
import { edicaoDigital } from './edicoes-leitura.js';
import { firebaseValidacao } from './social-config.js';
/*gerenciamento da estante*/

window.LPF_ESTANTE = (() => {
  // IDENTIFICADOR DOS DADOS NO NAVEGADOR
  const PREFIXO_STORAGE = 'lpf_estante_v1';
  const LIMITE_LIVROS = 15;

  // IDENTIFICAR A ESTANTE DO USUÁRIO AUTENTICADO
  function obterChaveStorage() {
    const usuario = auth.currentUser;

    if (!usuario || !usuario.uid) {
      throw new Error('Usuário não autenticado.');
    }

    const prefixo = firebaseValidacao ? `${PREFIXO_STORAGE}_teste_${firebaseValidacao.projectId}` : PREFIXO_STORAGE;
    return `${prefixo}_${usuario.uid}`;
  }

  function verificarLimite(livros) {
    if (livros.length >= LIMITE_LIVROS) {
      return {
        sucesso: false,
        codigo: 'LIMITE_ATINGIDO',
        mensagem:
          'Sua estante atingiu o limite de 15 livros. ' +
          'Remova um livro da Minha Estante para adicionar outro.',
      };
    }

    return null;
  }

  // LER OS LIVROS SALVOS
  function lerEstante() {
    const dados = localStorage.getItem(obterChaveStorage());

    if (!dados) {
      return [];
    }

    const estante = JSON.parse(dados);

    if (!Array.isArray(estante)) {
      throw new Error('Dados da estante inválidos.');
    }

    return estante.map((registro) =>
      registro.origem === 'catalogo'
        ? { ...registro, totalPaginas: totalDoCatalogo(registro.id) }
        : registro
    );
  }

  function totalDoCatalogo(idLivro) {
    const catalogo = window.LPF_LIVROS || {};
    if (!Object.hasOwn(catalogo, idLivro)) return null;
    const total = catalogo[idLivro].totalPaginas;
    return Number.isSafeInteger(total) && total > 0 ? total : null;
  }

  // SALVAR OS LIVROS DO USUÁRIO AUTENTICADO
  function salvarEstante(livros) {
    localStorage.setItem(obterChaveStorage(), JSON.stringify(livros));
  }

  // LISTAR OS LIVROS
  function listar() {
    try {
      return lerEstante();
    } catch (erro) {
      console.error('Erro ao consultar estante:', erro);
      return [];
    }
  }

  // BUSCAR UM LIVRO PELO ID
  function buscar(idLivro) {
    try {
      return lerEstante().find((livro) => livro.id === idLivro) || null;
    } catch (erro) {
      console.error('Erro ao buscar livro:', erro);
      return null;
    }
  }

  // ADICIONAR LIVRO À ESTANTE
  function adicionar(idLivro) {
    // CONFERIR SE O LIVRO EXISTE NO CATÁLOGO
    const catalogo = window.LPF_LIVROS || {};

    if (!Object.prototype.hasOwnProperty.call(catalogo, idLivro)) {
      return {
        sucesso: false,
        mensagem: 'Livro não encontrado no catálogo.',
      };
    }

    try {
      const estante = lerEstante();

      // EVITAR LIVROS DUPLICADOS
      const jaExiste = estante.some((livro) => livro.id === idLivro);

      if (jaExiste) {
        return {
          sucesso: true,
          adicionado: false,
          mensagem: 'Este livro já está na sua estante.',
        };
      }

      const bloqueio = verificarLimite(estante);

      if (bloqueio) {
        return bloqueio;
      }
      // CRIAR O REGISTRO DE LEITURA
      const novoLivro = {
        id: idLivro,
        origem: 'catalogo',
        status: 'quero-ler',
        paginasLidas: 0,
        totalPaginas: totalDoCatalogo(idLivro),
        avaliacao: null,
        comentario: '',
        adicionadoEm: new Date().toISOString(),
      };

      estante.push(novoLivro);

      // SALVAR NO NAVEGADOR
      salvarEstante(estante);

      return {
        sucesso: true,
        adicionado: true,
        mensagem: 'Livro adicionado à sua estante!',
      };
    } catch (erro) {
      console.error('Erro ao salvar livro:', erro);

      return {
        sucesso: false,
        mensagem: 'Não foi possível salvar o livro.',
      };
    }
  }

  // ATUALIZAR INFORMAÇÕES DE LEITURA
  function atualizar(idLivro, alteracoes) {
    const statusPermitidos = ['quero-ler', 'lendo', 'lido'];
    const status = alteracoes.status;
    const paginasLidas = Number(alteracoes.paginasLidas);

    const avaliacao =
      alteracoes.avaliacao === '' ? null : Number(alteracoes.avaliacao);

    const comentario = String(alteracoes.comentario || '').trim();

    // VALIDAR AS INFORMAÇÕES
    if (!statusPermitidos.includes(status)) {
      return { sucesso: false, mensagem: 'Status inválido.' };
    }

    if (
      (typeof alteracoes.paginasLidas !== 'number' &&
        (typeof alteracoes.paginasLidas !== 'string' || !alteracoes.paginasLidas.trim())) ||
      !Number.isSafeInteger(paginasLidas) ||
      paginasLidas < 0
    ) {
      return {
        sucesso: false,
        mensagem: 'Informe uma quantidade válida de páginas lidas.',
      };
    }

    if (
      avaliacao !== null &&
      (!Number.isInteger(avaliacao) || avaliacao < 1 || avaliacao > 5)
    ) {
      return { sucesso: false, mensagem: 'Avaliação inválida.' };
    }

    try {
      const livros = lerEstante();
      const indice = livros.findIndex((livro) => livro.id === idLivro);

      if (indice === -1) {
        return { sucesso: false, mensagem: 'Livro não encontrado.' };
      }

      let totalPaginas = totalDoCatalogo(idLivro);
      if (livros[indice].origem === 'manual') {
        totalPaginas = alteracoes.totalPaginas === '' ? null : Number(alteracoes.totalPaginas);
      }

      if (
        totalPaginas !== null &&
        (!Number.isInteger(totalPaginas) || totalPaginas <= 0)
      ) {
        return {
          sucesso: false,
          mensagem: 'O total de páginas deve ser maior que zero.',
        };
      }

      if (totalPaginas !== null && paginasLidas > totalPaginas) {
        return {
          sucesso: false,
          mensagem: 'Páginas lidas não podem superar o total.',
        };
      }

      livros[indice] = {
        ...livros[indice],
        status,
        paginasLidas,
        totalPaginas,
        avaliacao,
        comentario,
      };

      salvarEstante(livros);

      return {
        sucesso: true,
        mensagem: 'Leitura atualizada com sucesso!',
      };
    } catch (erro) {
      console.error('Erro ao atualizar leitura:', erro);
      return {
        sucesso: false,
        mensagem: 'Não foi possível salvar as alterações.',
      };
    }
  }

  // REMOVER UM LIVRO DA ESTANTE
  function remover(idLivro) {
    try {
      const livros = lerEstante();

      const existe = livros.some((livro) => livro.id === idLivro);

      if (!existe) {
        return {
          sucesso: false,
          mensagem: 'Livro não encontrado na estante.',
        };
      }

      const estanteAtualizada = livros.filter((livro) => livro.id !== idLivro);

      salvarEstante(estanteAtualizada);

      return {
        sucesso: true,
        mensagem: 'Livro removido da estante.',
      };
    } catch (erro) {
      console.error('Erro ao remover livro:', erro);

      return {
        sucesso: false,
        mensagem: 'Não foi possível remover o livro.',
      };
    }
  }

  // ADD LIVRO MANUALMENTE

  function adicionarManual(dados) {
    const titulo = String(dados.titulo || '').trim();
    const autor = String(dados.autor || '').trim();
    const genero = String(dados.genero || '').trim();

    const status = dados.status || 'quero-ler';

    const ano = dados.ano === '' ? null : Number(dados.ano);

    const totalPaginas =
      dados.totalPaginas === '' ? null : Number(dados.totalPaginas);

    const paginasLidas =
      dados.paginasLidas === '' ? 0 : Number(dados.paginasLidas);

    const avaliacao = dados.avaliacao === '' ? null : Number(dados.avaliacao);

    const comentario = String(dados.comentario || '').trim();

    // VALIDAR CAMPOS OBRIGATÓRIOS
    if (!titulo || !autor || !genero) {
      return {
        sucesso: false,
        mensagem: 'Preencha título, autor e gênero.',
      };
    }

    // VALIDAR STATUS
    if (!['quero-ler', 'lendo', 'lido'].includes(status)) {
      return {
        sucesso: false,
        mensagem: 'Status de leitura inválido.',
      };
    }

    // VALIDAR ANO
    if (ano !== null && (!Number.isInteger(ano) || ano < 1 || ano > 2100)) {
      return {
        sucesso: false,
        mensagem: 'Ano de publicação inválido.',
      };
    }

    // VALIDAR PÁGINAS
    if (
      totalPaginas !== null &&
      (!Number.isInteger(totalPaginas) || totalPaginas <= 0)
    ) {
      return {
        sucesso: false,
        mensagem: 'Informe um total de páginas válido.',
      };
    }

    if (!Number.isInteger(paginasLidas) || paginasLidas < 0) {
      return {
        sucesso: false,
        mensagem: 'Informe uma quantidade válida de páginas lidas.',
      };
    }

    if (totalPaginas !== null && paginasLidas > totalPaginas) {
      return {
        sucesso: false,
        mensagem: 'Páginas lidas não podem superar o total.',
      };
    }

    // VALIDAR AVALIAÇÃO
    if (
      avaliacao !== null &&
      (!Number.isInteger(avaliacao) || avaliacao < 1 || avaliacao > 5)
    ) {
      return {
        sucesso: false,
        mensagem: 'A avaliação deve ser de 1 a 5 estrelas.',
      };
    }

    if (comentario.length > 500) {
      return {
        sucesso: false,
        mensagem: 'O comentário pode ter até 500 caracteres.',
      };
    }

    try {
      const livros = lerEstante();

      // NORMALIZAR TEXTO PARA EVITAR DUPLICAÇÕES
      function normalizar(texto) {
        return String(texto || '')
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/\s+/g, ' ')
          .trim();
      }

      // COMPARAR COM OS LIVROS JÁ SALVOS
      const duplicado = livros.some((registro) => {
        const informacoes =
          registro.origem === 'manual'
            ? registro
            : window.LPF_LIVROS?.[registro.id];

        if (!informacoes) return false;

        return (
          normalizar(informacoes.titulo) === normalizar(titulo) &&
          normalizar(informacoes.autor) === normalizar(autor)
        );
      });

      if (duplicado) {
        return {
          sucesso: false,
          mensagem: 'Este livro já está na sua estante.',
        };
      }

      const bloqueio = verificarLimite(livros);

      if (bloqueio) {
        return bloqueio;
      }
      // CRIAR IDENTIFICADOR EXCLUSIVO
      const id = `manual-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 10)}`;

      const novoLivro = {
        id,
        origem: 'manual',
        titulo,
        autor,
        genero,
        ano,
        capa: dados.capa || null,
        status,
        totalPaginas,
        paginasLidas,
        avaliacao,
        comentario,
        adicionadoEm: new Date().toISOString(),
      };

      livros.push(novoLivro);

      salvarEstante(livros);

      return {
        sucesso: true,
        id,
        mensagem: 'Livro adicionado à sua estante!',
      };
    } catch (erro) {
      console.error('Erro ao cadastrar livro manual:', erro);

      return {
        sucesso: false,
        mensagem:
          'Não foi possível salvar o livro. Verifique o espaço disponível no navegador.',
      };
    }
  }

  // A paginação digital pertence à sua edição e não altera a paginação do catálogo.
  function atualizarLeituraDigital(idLivro, edicao, acao, pagina) {
    const digital = edicaoDigital(idLivro);
    if (!digital || digital.id !== edicao ||
        !Number.isSafeInteger(pagina) || pagina < 0 || pagina >= digital.totalPaginas ||
        !['abrir', 'ler', 'marcar'].includes(acao)) {
      return { sucesso: false, mensagem: 'Alteração de leitura inválida.' };
    }

    try {
      const livros = lerEstante();
      const registro = livros.find(livro => livro.id === idLivro && livro.origem === 'catalogo');
      if (!registro) {
        return { sucesso: false, mensagem: 'Livro indisponível na sua estante.' };
      }

      const anterior = registro.leituraDigital;
      const estado = anterior?.edicao === edicao
        ? anterior
        : { edicao, pagina: 0, lidas: [], marcadores: [] };

      if (acao === 'abrir') estado.pagina = pagina;
      if (acao === 'ler' && !estado.lidas.includes(pagina)) estado.lidas.push(pagina);
      if (acao === 'marcar') {
        estado.marcadores = estado.marcadores.includes(pagina)
          ? estado.marcadores.filter(indice => indice !== pagina)
          : [...estado.marcadores, pagina];
      }

      registro.leituraDigital = estado;
      salvarEstante(livros);
      return { sucesso: true, estado };
    } catch (erro) {
      console.error('Falha ao salvar leitura digital:', erro);
      return { sucesso: false, mensagem: 'Não foi possível salvar na Minha Estante.' };
    }
  }

  // DISPONIBILIZAR AS FUNÇÕES PARA OUTRAS PÁGINAS
  return {
    listar,
    buscar,
    adicionar,
    adicionarManual,
    atualizarLeituraDigital,
    obterChaveStorage,
    atualizar,
    remover,
  };
})();
