const dialog = document.querySelector('.notice-dialog');
const dialogMessage = document.querySelector('.dialog-message');
const closeDialogButton = document.querySelector('.dialog-close');
const statusMessage = document.querySelector('.interaction-status');
const paymentDialog = document.querySelector('.payment-dialog');
const paymentForm = document.querySelector('.payment-form');
const paymentCloseButton = document.querySelector('.payment-close');
const paymentMethodStep = document.querySelector('.payment-method-step');
const paymentCardStep = document.querySelector('.payment-card-step');
const paymentPixStep = document.querySelector('.payment-pix-step');
const paymentBackButton = document.querySelector('.payment-back');
const pixBackButton = document.querySelector('.pix-back');
const cardInputs = paymentCardStep.querySelectorAll('input');

function showPaymentStep(step) {
  paymentMethodStep.hidden = step !== 'method';
  paymentCardStep.hidden = step !== 'card';
  paymentPixStep.hidden = step !== 'pix';
  cardInputs.forEach((input) => {
    input.disabled = step !== 'card';
  });
}

function renderFakeQr() {
  const grid = document.querySelector('.fake-qr-grid');
  const size = 21;
  grid.replaceChildren();
  grid.style.setProperty('--qr-size', size);

  for (let row = 0; row < size; row += 1) {
    for (let column = 0; column < size; column += 1) {
      const cell = document.createElement('span');
      let isDark = (row * 17 + column * 31 + row * column * 7) % 11 < 5;

      [
        [0, 0],
        [0, size - 7],
        [size - 7, 0],
      ].forEach(([top, left]) => {
        const finderRow = row - top;
        const finderColumn = column - left;
        if (
          finderRow >= 0 &&
          finderRow < 7 &&
          finderColumn >= 0 &&
          finderColumn < 7
        ) {
          isDark =
            finderRow === 0 ||
            finderRow === 6 ||
            finderColumn === 0 ||
            finderColumn === 6 ||
            (finderRow >= 2 &&
              finderRow <= 4 &&
              finderColumn >= 2 &&
              finderColumn <= 4);
        }
      });

      cell.classList.toggle('is-dark', isDark);
      grid.append(cell);
    }
  }
}

renderFakeQr();

function showNotice(message) {
  dialogMessage.textContent = message;
  dialog.showModal();
  closeDialogButton.focus();
}

document.querySelectorAll('[data-notice]').forEach((link) => {
  link.addEventListener('click', (event) => {
    event.preventDefault();
    showNotice(link.dataset.notice);
  });
});

closeDialogButton.addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (event) => {
  if (event.target === dialog) {
    dialog.close();
  }
});

document.querySelectorAll('.plan-button').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.plan-button').forEach((planButton) => {
      planButton.setAttribute('aria-pressed', 'false');
      planButton.closest('.plan').classList.remove('selected');
    });

    button.setAttribute('aria-pressed', 'true');
    button.closest('.plan').classList.add('selected');
    statusMessage.textContent = `Plano ${button.closest('.plan').querySelector('h2').textContent} selecionado.`;

    if (button.hasAttribute('data-payment-trigger')) {
      paymentForm.reset();
      showPaymentStep('method');
      paymentDialog.showModal();
    }
  });
});

paymentForm.querySelectorAll('[name="payment-method"]').forEach((input) => {
  input.addEventListener('change', () => {
    if (input.value === 'cartao' && input.checked) {
      showPaymentStep('card');
      paymentCardStep.querySelector('input').focus();
    }
  });
});

paymentBackButton.addEventListener('click', () => {
  cardInputs.forEach((input) => {
    input.value = '';
  });
  showPaymentStep('method');
  paymentForm.querySelector('[name="payment-method"][value="cartao"]').focus();
});

pixBackButton.addEventListener('click', () => {
  showPaymentStep('method');
  paymentForm.querySelector('[name="payment-method"][value="pix"]').focus();
});

paymentCloseButton.addEventListener('click', () => paymentDialog.close());
paymentDialog.addEventListener('click', (event) => {
  if (event.target === paymentDialog) {
    paymentDialog.close();
  }
});
paymentDialog.addEventListener('close', () => {
  paymentForm.reset();
  showPaymentStep('method');
});

paymentForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const paymentMethod = new FormData(paymentForm).get('payment-method');
  if (paymentMethod === 'pix') {
    showPaymentStep('pix');
    pixBackButton.focus();
  } else if (paymentMethod === 'cartao') {
    cardInputs.forEach((input) => {
      input.value = '';
    });
  }
});

const accessibilityButton = document.querySelector('.accessibility');
accessibilityButton?.addEventListener('click', () => {
  const isEnabled = document.body.classList.toggle('accessible-mode');
  accessibilityButton.setAttribute('aria-pressed', String(isEnabled));
  accessibilityButton.setAttribute(
    'aria-label',
    isEnabled ? 'Desativar modo acessível' : 'Ativar modo acessível',
  );
});

