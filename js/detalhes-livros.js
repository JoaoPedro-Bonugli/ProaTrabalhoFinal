let pagina = 15;
const total = 320;
let nota = 0;

function atualizar() {
  const pct = Math.round(pagina / total * 100);
  document.getElementById('paginaAtualLabel').textContent = pagina;
  document.getElementById('paginaRodape').textContent = pagina;
  document.getElementById('porcentagemLabel').textContent = pct + '%';
  document.getElementById('barraProgresso').style.width = pct + '%';
}

document.getElementById('btnProximo').onclick = () => { if (pagina < total) { pagina++; atualizar(); } };
document.getElementById('btnAnterior').onclick = () => { if (pagina > 1) { pagina--; atualizar(); } };
document.getElementById('btnContinuar').onclick = () => { pagina++; atualizar(); };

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
document.getElementById('btnSalvarPagina').onclick = () => alert('Página ' + pagina + ' salva!');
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