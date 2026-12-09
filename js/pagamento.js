const dialogo = document.querySelector('#resultadoPagamento');
const titulo = document.querySelector('#tituloResultado');
const mensagem = document.querySelector('#mensagemResultado');
const fechar = document.querySelector('#fecharResultado');
const cartao = document.querySelector('#simularCartao');
const pix = document.querySelector('#simularPix');
const boleto = document.querySelector('#simularBoleto');
const tipos = document.querySelectorAll('[name="tipo-cartao"]');
const exemploPix = document.querySelector('#exemploPix');
const exemploBoleto = document.querySelector('#exemploBoleto');
let acionador;

function tipoSelecionado() {
  return document.querySelector('[name="tipo-cartao"]:checked').value;
}

function atualizarCartao() {
  cartao.textContent = 'Simular cartão de ' + tipoSelecionado();
}

function mostrarResultado(botao, cabecalho, texto, exemplo) {
  acionador = botao;
  titulo.textContent = cabecalho;
  mensagem.textContent = texto;
  exemploPix.hidden = exemplo !== exemploPix;
  exemploBoleto.hidden = exemplo !== exemploBoleto;
  dialogo.showModal();
  fechar.focus();
}

tipos.forEach(tipo => tipo.addEventListener('change', atualizarCartao));
atualizarCartao();

cartao.addEventListener('click', () => {
  mostrarResultado(
    cartao,
    'Simulação com cartão de ' + tipoSelecionado(),
    'Simulação concluída. Nenhuma cobrança foi feita e nenhum benefício foi ativado.',
  );
});

pix.addEventListener('click', () => {
  mostrarResultado(pix, 'Pix demonstrativo', 'Representação visual sem valor para pagamento.', exemploPix);
});

boleto.addEventListener('click', () => {
  mostrarResultado(boleto, 'Boleto demonstrativo', 'Exemplo sem código de barras e sem valor para pagamento.', exemploBoleto);
});

fechar.addEventListener('click', () => dialogo.close());
dialogo.addEventListener('close', () => acionador?.focus());

cartao.disabled = false;
pix.disabled = false;
boleto.disabled = false;