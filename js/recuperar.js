import { sendPasswordResetEmail } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';

import { auth } from './firebase-config.js';

// Elementos do formulário
const formulario = document.getElementById('formRecuperacaoAlt');
const campoEmail = document.getElementById('recuperacaoAltUsuario');
const botaoContinuar = document.getElementById('botaoRecuperacaoAlt');
const mensagem = document.getElementById('mensagemRecuperacaoAlt');

// Exibir mensagens na página
function mostrarMensagem(texto) {
  mensagem.textContent = texto;
  mensagem.hidden = false;
}

// Configurar idioma dos e-mails do Firebase
auth.languageCode = 'pt-BR';

// Enviar solicitação de recuperação
formulario.addEventListener('submit', async (evento) => {
  evento.preventDefault();

  if (botaoContinuar.disabled || !formulario.reportValidity()) {
    return;
  }

  const email = campoEmail.value.trim();

  botaoContinuar.disabled = true;
  mostrarMensagem('Processando sua solicitação...');

  try {
    // Solicitar o e-mail de recuperação
    await sendPasswordResetEmail(auth, email);

    mostrarMensagem(
      'Se existir uma conta com esse e-mail, você receberá um link para redefinir sua senha. Verifique também a caixa de spam.',
    );
  } catch (erro) {
    console.error('Erro na recuperação:', erro.code);

    switch (erro.code) {
      case 'auth/invalid-email':
        mostrarMensagem('Digite um endereço de e-mail válido.');
        break;

      case 'auth/too-many-requests':
        mostrarMensagem('Muitas solicitações. Tente novamente mais tarde.');
        break;

      case 'auth/network-request-failed':
        mostrarMensagem('Erro de conexão. Verifique sua internet.');
        break;

      case 'auth/user-not-found':
        // Não revelar se o endereço está cadastrado
        mostrarMensagem(
          'Se existir uma conta com esse e-mail, você receberá um link para redefinir sua senha. Verifique também a caixa de spam.',
        );
        break;

      default:
        mostrarMensagem(
          'Não foi possível processar a solicitação. Tente novamente.',
        );
    }
  } finally {
    botaoContinuar.disabled = false;
  }
});

// Habilitar o botão após configurar o formulário
botaoContinuar.disabled = false;
