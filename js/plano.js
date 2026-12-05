const dialog = document.querySelector(".notice-dialog");
const dialogMessage = document.querySelector(".dialog-message");
const closeDialogButton = document.querySelector(".dialog-close");
const statusMessage = document.querySelector(".interaction-status");

function showNotice(message) {
  dialogMessage.textContent = message;
  dialog.showModal();
  closeDialogButton.focus();
}

document.querySelector(".login").addEventListener("click", () => {
  showNotice("O acesso à conta ainda não está disponível nesta demonstração.");
});

document.querySelectorAll("[data-notice]").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    showNotice(link.dataset.notice);
  });
});

closeDialogButton.addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) {
    dialog.close();
  }
});

document.querySelectorAll(".plan-button").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".plan-button").forEach((planButton) => {
      planButton.setAttribute("aria-pressed", "false");
      planButton.closest(".plan").classList.remove("selected");
    });

    button.setAttribute("aria-pressed", "true");
    button.closest(".plan").classList.add("selected");
    statusMessage.textContent = `Plano ${button.closest(".plan").querySelector("h2").textContent} selecionado.`;
  });
});

const accessibilityButton = document.querySelector(".accessibility");
accessibilityButton.addEventListener("click", () => {
  const isEnabled = document.body.classList.toggle("accessible-mode");
  accessibilityButton.setAttribute("aria-pressed", String(isEnabled));
  accessibilityButton.setAttribute(
    "aria-label",
    isEnabled ? "Desativar modo acessível" : "Ativar modo acessível",
  );
});
