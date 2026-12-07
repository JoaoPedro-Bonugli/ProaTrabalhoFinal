import {
  GoogleAuthProvider,
  signInWithPopup,
  getAdditionalUserInfo,
} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';

// Importar o Firebase configurado
import { auth } from './firebase-config.js';

// Elementos do HTML
const botaoGoogle = document.getElementById('btnLoginGoogle');
const mensagemLogin = document.getElementById('mensagemLogin');

// Provedor Google
const provedorGoogle = new GoogleAuthProvider();

// Exibir mensagens na tela
function mostrarMensagem(texto) {
  if (!mensagemLogin) return;

  mensagemLogin.textContent = texto;
  mensagemLogin.hidden = false;
}

// Configurar botão Google
if (botaoGoogle) {
  botaoGoogle.disabled = false;

  botaoGoogle.addEventListener('click', async () => {
    botaoGoogle.disabled = true;

    mostrarMensagem('Abrindo login com Google...');

    let loginConcluido = false;

    try {
      // Autenticar com Google
      const resultado = await signInWithPopup(
        auth,
        provedorGoogle
      );

      const usuario = resultado.user;
      const nome = usuario.displayName || 'leitor(a)';

      // Verificar se a conta foi criada neste login
      const informacoes = getAdditionalUserInfo(resultado);
      const novoUsuario = informacoes?.isNewUser === true;

      // Mensagem personalizada
      const mensagem = novoUsuario
        ? `Bem-vindo(a) ao LPF, ${nome}!`
        : `Bem-vindo(a) de volta ao LPF, ${nome}!`;

      mostrarMensagem(mensagem);

      loginConcluido = true;

      // Redirecionar para a Home após a mensagem
      window.setTimeout(() => {
        window.location.replace('../index.html');
      }, 1800);

    } catch (erro) {
      console.error('Erro no login com Google:', erro);

      if (erro.code === 'auth/popup-closed-by-user') {
        mostrarMensagem(
          'Login cancelado. Tente novamente quando desejar.'
        );
      } else if (erro.code === 'auth/popup-blocked') {
        mostrarMensagem(
          'O navegador bloqueou a janela. Permita pop-ups e tente novamente.'
        );
      } else if (erro.code === 'auth/unauthorized-domain') {
        mostrarMensagem(
          'Este domínio não está autorizado no Firebase.'
        );
      } else {
        mostrarMensagem(
          'Não foi possível entrar com Google. Tente novamente.'
        );
      }

    } finally {
      // Só permite nova tentativa se o login não foi concluído
      if (!loginConcluido) {
        botaoGoogle.disabled = false;
      }
    }
  });
}