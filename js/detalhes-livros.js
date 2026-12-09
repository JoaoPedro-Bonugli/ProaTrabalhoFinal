import './estante.js';
import { auth } from './firebase-config.js';
import { livroComPrevia } from './previa-leitura.js';

const slug = new URLSearchParams(location.search).get('id');
const estante = window.LPF_ESTANTE;
const campo = id => document.getElementById(id);
const aviso = campo('estadoLeitor');
const conteudo = campo('conteudoLeitor');
let uid = null;
let pagina = 0;
let total = null;
let nota = 0;

function atualizar() {
  const pct = total === null ? null : Math.min(100, Math.round(pagina / total * 100));
  campo('paginaAtualLabel').textContent = pagina;
  campo('paginaRodape').textContent = pagina;
  campo('porcentagemLabel').textContent = pct === null ? '—' : pct + '%';
  campo('barraProgresso').style.width = (pct ?? 0) + '%';
  campo('btnAnterior').disabled = pagina === 0;
  campo('btnProximo').disabled = total !== null && pagina >= total;
  campo('btnContinuar').disabled = campo('btnProximo').disabled;
}

function salvarProgresso(delta, confirmar = false) {
  if (uid === null || uid !== auth.currentUser?.uid) return;
  const registro = estante.buscar(slug);
  if (!livroComPrevia(registro)) {
    conteudo.hidden = true;
    aviso.hidden = false;
    aviso.textContent = 'Este livro não está disponível na sua estante.';
    return;
  }

  const alvo = registro.paginasLidas + delta;
  const resultado = estante.atualizar(slug, {
    status: alvo > 0 && registro.status === 'quero-ler' ? 'lendo' : registro.status,
    paginasLidas: alvo,
    avaliacao: registro.avaliacao ?? '',
    comentario: registro.comentario,
  });
  if (!resultado.sucesso) {
    aviso.hidden = false;
    aviso.textContent = resultado.mensagem;
    return;
  }

  pagina = alvo;
  atualizar();
  aviso.textContent = confirmar ? 'Progresso salvo na Minha Estante.' : '';
  aviso.hidden = !confirmar;
}

campo('btnAnterior').onclick = () => salvarProgresso(-1);
campo('btnProximo').onclick = campo('btnContinuar').onclick = () => salvarProgresso(1);
campo('btnSalvarPagina').onclick = () => salvarProgresso(0, true);

auth.onAuthStateChanged(usuario => {
  if (uid !== null && uid !== usuario?.uid) {
    // Recomeçar a página antes de exibir dados locais de outra sessão.
    conteudo.hidden = true;
    location.reload();
    return;
  }
  const registro = usuario && slug ? estante.buscar(slug) : null;
  const livro = livroComPrevia(registro);
  if (!livro) {
    aviso.textContent = usuario ? 'Prévia indisponível para este livro na sua estante.' : 'Entre na sua conta para acessar a prévia pela Minha Estante.';
    return;
  }

  uid = usuario.uid;
  pagina = registro.paginasLidas;
  total = registro.totalPaginas;
  const capa = campo('detalhe-capa');
  capa.src = livro.capa;
  capa.alt = 'Capa de ' + livro.titulo;
  campo('detalhe-genero').textContent = livro.genero;
  campo('detalhe-titulo').textContent = livro.titulo;
  campo('detalhe-autor').textContent = livro.autor;
  campo('detalhe-categoria').textContent = livro.subgenero || livro.genero;
  campo('detalhe-capitulos').textContent = livro.capitulos || '—';
  for (const id of ['detalhe-paginas', 'detalhe-pagina-total', 'detalhe-pagina-total-rodape']) {
    campo(id).textContent = total ?? '—';
  }
  const sinopse = document.createElement('p');
  sinopse.textContent = livro.sinopse;
  campo('textoLivro').replaceChildren(sinopse);
  document.title = livro.titulo + ' | LPF';
  atualizar();
  aviso.hidden = true;
  conteudo.hidden = false;
});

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
  const titulo = document.createElement('small');
  titulo.textContent = 'ANOTAÇÃO · PÁG. ' + pagina;
  const texto = document.createElement('p');
  texto.textContent = v;
  d.append(titulo, texto);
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
  const autor = document.createElement('strong');
  autor.textContent = 'Você';
  const texto = document.createElement('p');
  texto.textContent = v;
  d.append(autor, texto);
  document.getElementById('listaComentarios').appendChild(d);
  document.getElementById('inputComentario').value = '';
};
