let dialogo;

export async function usuarioDaEstante() {
  try {
    const { auth } = await import('./firebase-config.js');
    await auth.authStateReady();
    return auth.currentUser;
  } catch (erro) {
    console.error('Não foi possível verificar a sessão da estante:', erro.code);
    return null;
  }
}

export async function autorizarAdicao(botao) {
  if (await usuarioDaEstante()) return true;

  if (!dialogo) {
    dialogo = document.createElement('dialog');
    dialogo.className = 'modal-login-obrigatorio';
    dialogo.setAttribute('aria-labelledby', 'tituloLoginEstante');
    dialogo.setAttribute('aria-describedby', 'descricaoLoginEstante');
    dialogo.innerHTML = `
      <form method="dialog" class="modal-login-conteudo">
        <h2 id="tituloLoginEstante">Entre para adicionar livros</h2>
        <p id="descricaoLoginEstante">É necessário entrar na sua conta para adicionar livros à Minha Estante.</p>
        <a href="./login.html" class="modal-login-botao">Ir para o Login</a>
        <button type="submit" class="modal-login-voltar" autofocus>Continuar explorando</button>
      </form>`;
    document.body.append(dialogo);
  }

  if (!dialogo.open) {
    dialogo.addEventListener('close', () => botao.focus(), { once: true });
    dialogo.showModal();
  }

  return false;
}
