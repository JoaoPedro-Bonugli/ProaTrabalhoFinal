import {
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import { auth } from "./firebase-config.js";

// Elementos do cabeçalho
const linkEntrar = document.getElementById("linkEntrar");
const areaPerfil = document.getElementById("areaPerfil");
const botaoPerfil = document.getElementById("botaoPerfil");
const menuPerfil = document.getElementById("menuPerfil");
const nomeUsuario = document.getElementById("nomeUsuario");
const botaoSair = document.getElementById("botaoSair");
const conviteCadastro = document.getElementById("conviteCadastro");

// Fecha o menu do perfil
function fecharMenu() {
  menuPerfil.hidden = true;
  botaoPerfil.setAttribute("aria-expanded", "false");
}

// Verifica se existe uma sessão autenticada
onAuthStateChanged(auth, (usuario) => {
  if (conviteCadastro) conviteCadastro.hidden = Boolean(usuario);

  if (usuario) {
    // Usuário autenticado
    linkEntrar.hidden = true;
    areaPerfil.hidden = false;

    nomeUsuario.textContent =
      usuario.displayName || usuario.email || "Leitor(a)";
  } else {
    // Visitante
    linkEntrar.hidden = false;
    areaPerfil.hidden = true;
    nomeUsuario.textContent = "";
  }

  fecharMenu();
}, (erro) => {
  console.error("Erro ao verificar autenticação:", erro);

  linkEntrar.hidden = false;
  areaPerfil.hidden = true;
  fecharMenu();
});

// Abre e fecha o menu ao clicar no ícone
botaoPerfil.addEventListener("click", () => {
  const abrir = menuPerfil.hidden;

  menuPerfil.hidden = !abrir;
  botaoPerfil.setAttribute("aria-expanded", String(abrir));
});

// Fecha o menu ao clicar fora dele
document.addEventListener("click", (evento) => {
  if (!areaPerfil.contains(evento.target)) {
    fecharMenu();
  }
});

// Fecha o menu ao pressionar Escape
document.addEventListener("keydown", (evento) => {
  if (evento.key === "Escape") {
    fecharMenu();
  }
});

// Encerra a sessão do Firebase
botaoSair.addEventListener("click", async () => {
  botaoSair.disabled = true;

  try {
    await signOut(auth);

    // Atualiza a Home após encerrar a sessão
    window.location.reload();
  } catch (erro) {
    console.error("Erro ao sair da conta:", erro);
    alert("Não foi possível encerrar a sessão. Tente novamente.");
    botaoSair.disabled = false;
  }
});