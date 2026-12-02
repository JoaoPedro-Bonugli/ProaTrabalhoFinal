let pagina = 15;
const total = 320;
let capitulo = 1;

function atualizar() {
  const pct = Math.round(pagina / total * 100);
  document.getElementById('paginaLabel').textContent = pagina;
  document.getElementById('paginaRodape').textContent = pagina;
  document.getElementById('porcentagemLabel').textContent = pct + '%';
  document.getElementById('barraProgresso').style.width = pct + '%';
  document.getElementById('capituloAtualLabel').textContent = capitulo;
  document.getElementById('tituloCapitulo').textContent = 'Capítulo ' + capitulo;
}

// Passar páginas
document.getElementById('btnProximo').onclick = () => { if (pagina < total) { pagina++; atualizar(); } };
document.getElementById('btnAnterior').onclick = () => { if (pagina > 1) { pagina--; atualizar(); } };

// Trocar capítulo
document.querySelectorAll('.cap-btn').forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll('.cap-btn').forEach(b => b.classList.remove('ativo'));
    btn.classList.add('ativo');
    capitulo = Number(btn.dataset.cap);
    atualizar();
    document.getElementById('areaLeitura').scrollIntoView({ behavior: 'smooth' });
  };
});

// Fonte
let tamanho = 18;
document.getElementById('btnAumentar').onclick = () => { tamanho += 2; document.getElementById('textoLivro').style.fontSize = tamanho + 'px'; };
document.getElementById('btnDiminuir').onclick = () => { tamanho = Math.max(12, tamanho - 2); document.getElementById('textoLivro').style.fontSize = tamanho + 'px'; };

// Tema
document.querySelectorAll('.tema-btn').forEach(btn => {
  btn.onclick = () => {
    const t = document.getElementById('textoLivro');
    t.classList.remove('tema-sepia', 'tema-escuro');
    if (btn.dataset.tema !== 'claro') t.classList.add('tema-' + btn.dataset.tema);
  };
});

// Tela cheia + Marcador
document.getElementById('btnTelaCheia').onclick = () => {
  const el = document.getElementById('areaLeitura');
  document.fullscreenElement ? document.exitFullscreen() : el.requestFullscreen();
};
document.getElementById('btnMarcadorTopo').onclick = () => {
  const d = document.createElement('div');
  d.className = 'marcador';
  d.innerHTML = `<small>PÁGINA ${pagina}</small><p>Marcador salvo no Capítulo ${capitulo}.</p>`;
  document.getElementById('listaMarcadores').appendChild(d);
  alert('Página ' + pagina + ' salva!');
};

atualizar();