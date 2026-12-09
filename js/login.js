import { signInWithEmailAndPassword } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';

import { auth } from './firebase-config.js';
import { destinoDepoisDoLogin } from './social-retorno.js';

// Elementos do formulário
const formulario = document.getElementById('formLogin');
const campoEmail = document.getElementById('loginUsuario');
const campoSenha = document.getElementById('loginSenha');
const botaoMostrar = document.getElementById('mostrarSenha');
const mensagem = document.getElementById('mensagemLogin');
const botaoEntrar = formulario.querySelector('button[type="submit"]');
const botaoGoogle = document.getElementById('btnLoginGoogle');
const botaoVoltar = document.getElementById('voltarPagina');

// Exibir mensagens ao usuário
function mostrarMensagem(texto) {
  mensagem.textContent = texto;
}

// Voltar à página anterior, se o botão existir
if (botaoVoltar) {
  botaoVoltar.addEventListener('click', () => {
    const paginaAnterior = document.referrer;

    if (
      paginaAnterior &&
      new URL(paginaAnterior).origin === window.location.origin
    ) {
      window.history.back();
    } else {
      window.location.href = '../index.html';
    }
  });
}

// Mostrar ou ocultar senha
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

// Realizar login com e-mail e senha
formulario.addEventListener('submit', async (evento) => {
  evento.preventDefault();

  if (botaoEntrar.disabled || !formulario.reportValidity()) {
    return;
  }

  const email = campoEmail.value.trim();
  const senha = campoSenha.value;

  botaoEntrar.disabled = true;
  botaoGoogle.disabled = true;
  mostrarMensagem('Verificando seus dados...');

  let loginConcluido = false;

  try {
    // Autenticar usuário no Firebase
    const resultado = await signInWithEmailAndPassword(auth, email, senha);

    const usuario = resultado.user;
    const nome = usuario.displayName || 'leitor(a)';

    loginConcluido = true;

    mostrarMensagem(`Login realizado! Bem-vindo(a) de volta, ${nome}!`);

    // Redirecionar para a Home
    window.setTimeout(() => {
      window.location.replace(destinoDepoisDoLogin());
    }, 1800);
  } catch (erro) {
    console.error('Erro no login:', erro.code);

    switch (erro.code) {
      case 'auth/invalid-credential':
      case 'auth/wrong-password':
      case 'auth/user-not-found':
        mostrarMensagem('E-mail ou senha incorretos.');
        break;

      case 'auth/invalid-email':
        mostrarMensagem('Digite um e-mail válido.');
        break;

      case 'auth/user-disabled':
        mostrarMensagem('Esta conta está desativada.');
        break;

      case 'auth/too-many-requests':
        mostrarMensagem(
          'Muitas tentativas de login. Tente novamente mais tarde.',
        );
        break;

      case 'auth/network-request-failed':
        mostrarMensagem('Erro de conexão. Verifique sua internet.');
        break;

      default:
        mostrarMensagem('Não foi possível entrar. Tente novamente.');
    }
  } finally {
    if (!loginConcluido) {
      botaoEntrar.disabled = false;
      botaoGoogle.disabled = false;
    }
  }
});

// Habilitar o botão após configurar o formulário
botaoEntrar.disabled = false;
