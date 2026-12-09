// ========== 1. PEGA O LIVRO CLICADO NA MINHA ESTANTE ==========
const slug = new URLSearchParams(location.search).get('id') || 'dom-casmurro';
const livro = window.LPF_LIVROS && window.LPF_LIVROS[slug];

if (!livro) {
  document.getElementById('detalhe-titulo').textContent = 'Livro não encontrado';
  throw new Error('Livro não encontrado: ' + slug);
}

// Preenche capa, nome e dados automático
const capa = document.getElementById('detalhe-capa');
if (capa) { capa.src = livro.capa; capa.alt = 'Capa de ' + livro.titulo; }
document.getElementById('detalhe-genero').textContent = livro.genero;
document.getElementById('detalhe-titulo').textContent = livro.titulo;
document.getElementById('detalhe-autor').textContent = livro.autor;
document.getElementById('detalhe-categoria').textContent = livro.subgenero || livro.genero;
document.getElementById('detalhe-paginas').textContent = livro.totalPaginas;
if (document.getElementById('detalhe-capitulos')) document.getElementById('detalhe-capitulos').textContent = livro.capitulos || '—';
document.getElementById('detalhe-pagina-total').textContent = livro.totalPaginas;
document.getElementById('detalhe-pagina-total-rodape').textContent = livro.totalPaginas;
document.getElementById('leitor-titulo-texto').textContent = livro.titulo;
document.title = livro.titulo + ' | LPF';

// Texto - por enquanto a sinopse, depois você troca por livro.conteudo
const textoEl = document.getElementById('textoLivro');
if (textoEl) textoEl.innerHTML = '<h3 id="leitor-titulo-texto">' + livro.titulo + '</h3><p>' + livro.sinopse + '</p>';

// ========== 2. PROGRESSO - AGORA DINÂMICO E LIGADO NA MINHA ESTANTE ==========
const total = livro.totalPaginas;

function pegarRegistro() {
  return window.LPF_ESTANTE?.buscar?.(slug) || null;
}

let pagina = Number(pegarRegistro()?.paginasLidas) || Number(localStorage.getItem('lpf-progresso-' + slug)) || 1;
let nota = 0;

function atualizar() {
  const pct = Math.round(pagina / total * 100);
  document.getElementById('paginaAtualLabel').textContent = pagina;
  document.getElementById('paginaRodape').textContent = pagina;
  document.getElementById('porcentagemLabel').textContent = pct + '%';
  document.getElementById('barraProgresso').style.width = pct + '%';
}

function salvarProgresso() {
  const registro = pegarRegistro();

  // Tem que mandar o objeto COMPLETO, igual o form de edição da Minha Estante faz.
  // Se mandar só { paginasLidas } o estante.atualizar() rejeita.
  const alteracoes = {
    status: registro?.status || 'lendo',
    paginasLidas: String(pagina),
    totalPaginas: String(total),
    avaliacao: registro?.avaliacao ?? '',
    comentario: registro?.comentario || '',
  };

  const resultado = window.LPF_ESTANTE?.atualizar?.(slug, alteracoes);
  if (resultado && resultado.sucesso === false) {
    console.error('Não salvou na estante:', resultado.mensagem);
  }

  // Backup local, pra não zerar no F5 se o Firebase falhar
  localStorage.setItem('lpf-progresso-' + slug, pagina);
}

// O Firebase demora pra carregar, então tenta de novo depois que ele chegar
setTimeout(() => {
  const r = pegarRegistro();
  if (r && Number(r.paginasLidas) && Number(r.paginasLidas) !== pagina) {
    pagina = Number(r.paginasLidas);
    atualizar();
  }
}, 1000);

// ========== 3. SEU CÓDIGO DE ANTES ==========
document.getElementById('btnProximo').onclick = () => { if (pagina < total) { pagina++; atualizar(); salvarProgresso(); } };
document.getElementById('btnAnterior').onclick = () => { if (pagina > 1) { pagina--; atualizar(); salvarProgresso(); } };
document.getElementById('btnContinuar').onclick = () => { if (pagina < total) { pagina++; atualizar(); salvarProgresso(); } };

let tamanho = 17;
document.getElementById('btnAumentar').onclick = () => { tamanho += 2; document.getElementById('textoLivro').style.fontSize = tamanho + 'px'; };
document.getElementById('btnDiminuir').onclick = () => { tamanho = Math.max(12, tamanho - 2); document.getElementById('textoLivro').style.fontSize = tamanho + 'px'; };

document.getElementById('btnAjustes').onclick = () => {
  const p = document.getElementById('painelAjustes');
  p.hidden = !p.hidden;
};
document.querySelectorAll('input[name="tema"]').forEach(r => {
  r.onchange = () => {
    const t = document.getElementById('textoLivro');
    t.classList.remove('tema-escuro', 'tema-sepia');
    if (r.value !== 'claro') t.classList.add('tema-' + r.value);
  };
});

document.getElementById('btnTelaCheia').onclick = () => {
  const el = document.getElementById('areaLeitor');
  document.fullscreenElement ? document.exitFullscreen() : el.requestFullscreen();
};
document.getElementById('btnSalvarPagina').onclick = () => { salvarProgresso(); alert('Página ' + pagina + ' salva!'); };
document.getElementById('btnBaixar').onclick = () => alert('Baixando livro...');
document.getElementById('btnAddMarcador').onclick = () => {
  const d = document.createElement('div');
  d.className = 'marcador';
  d.innerHTML = `<small>PÁGINA ${pagina}</small><p>Marcador salvo.</p>`;
  document.getElementById('listaMarcadores').appendChild(d);
};

document.getElementById('btnSalvarAnotacao').onclick = () => {
  const v = document.getElementById('inputAnotacao').value.trim();
  if (!v) return;
  const d = document.createElement('div');
  d.className = 'marcador';
  d.innerHTML = `<small>ANOTAÇÃO - PÁG. ${pagina}</small><p>${v}</p>`;
  document.getElementById('listaAnotacoes').appendChild(d);
  document.getElementById('inputAnotacao').value = '';
};

document.querySelectorAll('#estrelas button').forEach(b => {
  b.onclick = () => {
    nota = Number(b.dataset.nota);
    document.querySelectorAll('#estrelas button').forEach((x, i) => {
      x.textContent = i < nota ? '★' : '☆';
      x.classList.toggle('ativa', i < nota);
    });
    document.getElementById('textoAvaliacao').textContent = `Sua nota: ${nota} de 5`;
  };
});
document.getElementById('btnAvaliar').onclick = () => {
  if (!nota) return alert('Escolha as estrelas primeiro');
  alert(`Você avaliou com ${nota} estrelas.`);
};

document.getElementById('btnPublicar').onclick = () => {
  const v = document.getElementById('inputComentario').value.trim();
  if (!v) return;
  const d = document.createElement('div');
  d.className = 'comentario-item';
  d.innerHTML = `<strong>Você</strong><p>${v}</p>`;
  document.getElementById('listaComentarios').appendChild(d);
  document.getElementById('inputComentario').value = '';
};

atualizar();