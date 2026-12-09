export const projetoOficial = 'lpf-autenticacao-teste';

const producaoHabilitada = false;
const origemPublicada = 'https://joaopedro-bonugli.github.io';
const caminhoPublicado = '/ProaTrabalhoFinal/';
const projetoValidacao = 'lpf-social-validacao';
const origemPiloto = 'http://localhost:5504';

const local = ['127.0.0.1', 'localhost'].includes(location.hostname) &&
  ['http:', 'https:'].includes(location.protocol);
let configuracao = null;
if (local && location.origin !== origemPiloto) {
  try {
    const override = await import('./social-config.local.js');
    configuracao = override.default;
  } catch {
    // O arquivo opcional de validação fica fora do Git.
  }
}

const firebase = configuracao?.firebase;
export const firebaseValidacao =
  configuracao?.habilitado === true && local && location.origin === configuracao.origem &&
  firebase?.projectId === projetoValidacao &&
  firebase.authDomain === projetoValidacao + '.firebaseapp.com' &&
  typeof firebase.apiKey === 'string' && firebase.apiKey &&
  typeof firebase.appId === 'string' && firebase.appId
    ? Object.freeze({
        projectId: projetoValidacao,
        authDomain: firebase.authDomain,
        apiKey: firebase.apiKey,
        appId: firebase.appId,
      })
    : null;

const producao = producaoHabilitada && location.origin === origemPublicada &&
  location.pathname.startsWith(caminhoPublicado);

let piloto = false;
if (location.origin === origemPiloto) {
  try {
    const opcao = await import('./social-piloto.local.js');
    piloto = opcao.default === true;
  } catch {
    // O piloto exige uma autorização explícita em arquivo local.
  }
}

let ambiente = null;
if (firebaseValidacao) ambiente = 'validacao';
else if (piloto) ambiente = 'piloto';
else if (producao) ambiente = 'producao';

export const projetoSocial = ambiente
  ? Object.freeze({ ambiente, projectId: firebaseValidacao?.projectId ?? projetoOficial })
  : null;
