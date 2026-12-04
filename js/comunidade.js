document.addEventListener('DOMContentLoaded', () => {
  const atividades = document.querySelectorAll('.atividade-card');

  atividades.forEach((atividade) => {
    const botaoCurtir = atividade.querySelector('.botao-curtir');
    const iconeCurtir = atividade.querySelector('.icone-curtir');
    const contagemCurtidas = atividade.querySelector('.contagem-curtidas');
    const botaoComentarios = atividade.querySelector('.botao-comentarios');
    const contagemComentarios = atividade.querySelector(
      '.contagem-comentarios',
    );
    const painelComentarios = atividade.querySelector('.comentarios');
    const formularioComentario = atividade.querySelector('.comentario-form');
    const campoComentario = atividade.querySelector(
      '.comentario-form textarea',
    );
    const listaComentarios = atividade.querySelector('.comentarios-lista');

    if (
      !botaoCurtir ||
      !iconeCurtir ||
      !contagemCurtidas ||
      !botaoComentarios ||
      !contagemComentarios ||
      !painelComentarios ||
      !formularioComentario ||
      !campoComentario ||
      !listaComentarios
    ) {
      console.error('Elementos de curtida ou comentário não encontrados.');
      return;
    }

    let curtidas = Number(contagemCurtidas.textContent);

    if (!Number.isSafeInteger(curtidas) || curtidas < 0) {
      console.error('A contagem inicial de curtidas é inválida.');
      return;
    }

    botaoCurtir.addEventListener('click', () => {
      const curtido = botaoCurtir.getAttribute('aria-pressed') !== 'true';
      curtidas += curtido ? 1 : -1;

      botaoCurtir.setAttribute('aria-pressed', String(curtido));
      botaoCurtir.setAttribute(
        'aria-label',
        `${curtido ? 'Descurtir' : 'Curtir'} avaliação, ${curtidas} curtidas`,
      );
      botaoCurtir.classList.toggle('curtido', curtido);
      iconeCurtir.textContent = curtido ? '♥' : '♡';
      contagemCurtidas.textContent = String(curtidas);
    });

    botaoComentarios.addEventListener('click', () => {
      const aberto = botaoComentarios.getAttribute('aria-expanded') !== 'true';

      botaoComentarios.setAttribute('aria-expanded', String(aberto));
      painelComentarios.hidden = !aberto;

      if (aberto) {
        campoComentario.focus();
      }
    });

    campoComentario.addEventListener('input', () => {
      campoComentario.setCustomValidity('');
    });

    formularioComentario.addEventListener('submit', (evento) => {
      evento.preventDefault();

      const texto = campoComentario.value.trim();

      if (!texto) {
        campoComentario.setCustomValidity(
          'Digite um comentário antes de publicar.',
        );
        campoComentario.reportValidity();
        return;
      }

      const comentario = document.createElement('li');
      comentario.textContent = texto;
      listaComentarios.append(comentario);

      contagemComentarios.textContent = String(
        listaComentarios.childElementCount,
      );
      campoComentario.value = '';
      campoComentario.focus();
    });
  });
});