document.addEventListener('DOMContentLoaded', () => {
  const formulario = document.querySelector('#formLogin');
  const campoSenha = document.querySelector('#loginSenha');
  const botaoMostrar = document.querySelector('#mostrarSenha');
  const mensagem = document.querySelector('#mensagemLogin');
  // VOLTAR À PÁGINA ANTERIOR
  const botaoVoltar = document.querySelector('#voltarPagina');

  // Só adiciona o evento se o botão existir no HTML
  if (botaoVoltar) {
    botaoVoltar.addEventListener('click', () => {
      const paginaAnterior = document.referrer;

      if (
        paginaAnterior &&
        new URL(paginaAnterior).origin === window.location.origin
      ) {
        window.history.back();
      } else {
        window.location.href =
          'https://joaopedro-bonugli.github.io/ProaTrabalhoFinal/index.html';
      }
    });
  }

  // Mostrar ou ocultar a senha
  botaoMostrar.addEventListener('click', () => {
    const senhaVisivel = campoSenha.type === 'password';

    campoSenha.type = senhaVisivel ? 'text' : 'password';

    botaoMostrar.textContent = senhaVisivel ? 'Ocultar' : 'Mostrar';

    botaoMostrar.setAttribute(
      'aria-label',
      senhaVisivel ? 'Ocultar senha' : 'Mostrar senha',
    );

    botaoMostrar.setAttribute('aria-pressed', String(senhaVisivel));
  });

  // Demonstração do formulário
  formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();

    if (!formulario.reportValidity()) {
      return;
    }

    mensagem.hidden = false;
    mensagem.textContent =
      'Este é um protótipo visual. ' +
      'A autenticação ainda não foi integrada.';
  });
});
