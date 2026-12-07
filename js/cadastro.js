import {
  createUserWithEmailAndPassword,
  updateProfile
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import { auth } from "./firebase-config.js";

// Elementos do formulário
const formulario = document.getElementById("formCadastroAlternativo");
const botaoCadastro = document.getElementById("botaoCadastroAlt");
const mensagemCadastro = document.getElementById("mensagemCadastroAlt");

// Exibir mensagens ao usuário
function mostrarMensagem(texto) {
  mensagemCadastro.textContent = texto;
  mensagemCadastro.hidden = false;
}

// Cadastro com Firebase
botaoCadastro.addEventListener("click", async () => {

  // Validar os campos obrigatórios do HTML
  if (!formulario.reportValidity()) {
    return;
  }

  // Obter os dados do formulário
  const nome = document.getElementById("cadastroAltNome").value.trim();

  const email = document.getElementById("cadastroAltEmail").value.trim();

  const confirmarEmail = document.getElementById("cadastroAltConfirmarEmail").value.trim();

  const senha = document.getElementById("cadastroAltSenha").value;

  // Verificar se os e-mails coincidem
  if (email.toLowerCase() !== confirmarEmail.toLowerCase()) {
    mostrarMensagem("Os e-mails informados não coincidem.");
    return;
  }

  // Verificar o tamanho da senha
  if (senha.length < 8) {
    mostrarMensagem("A senha deve ter pelo menos 8 caracteres.");
    return;
  }

  botaoCadastro.disabled = true;
  mostrarMensagem("Criando sua conta...");

  try {
    // Criar a conta no Firebase
    const resultado = await createUserWithEmailAndPassword(
      auth,
      email,
      senha
    );

    // Salvar o nome do usuário
    let nomeSalvo = true;

    try {
      await updateProfile(resultado.user, {
        displayName: nome
      });
    } catch (erroPerfil) {
      nomeSalvo = false;
      console.error("Erro ao salvar nome:", erroPerfil);
    }

    // Confirmar o cadastro
    if (nomeSalvo) {
      mostrarMensagem(`Conta criada com sucesso! Bem-vindo(a), ${nome}!`);
    } else {
      mostrarMensagem("Conta criada, mas não foi possível salvar seu nome no perfil.");
    }

    // Redirecionar para a Home
    window.setTimeout(() => {
      window.location.replace("../index.html");
    }, 1800);

  } catch (erro) {
    console.error("Erro ao criar conta:", erro.code);

    switch (erro.code) {
      case "auth/email-already-in-use":
        mostrarMensagem("Este e-mail já está cadastrado.");
        break;

      case "auth/invalid-email":
        mostrarMensagem("Digite um endereço de e-mail válido.");
        break;

      case "auth/weak-password":
        mostrarMensagem("A senha informada é muito fraca.");
        break;

      case "auth/network-request-failed":
        mostrarMensagem("Erro de conexão. Verifique sua internet.");
        break;

      default:
        mostrarMensagem("Não foi possível criar sua conta. Tente novamente.");
    }

    botaoCadastro.disabled = false;
  }
});