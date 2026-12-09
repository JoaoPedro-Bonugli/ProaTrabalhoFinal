// O arquivo de configuração local é opcional e fica fora do Git.
const local = ['127.0.0.1', 'localhost'].includes(location.hostname) &&
  ['http:', 'https:'].includes(location.protocol);
let configuracao = null;
if (local) {
  try {
    const override = await import('./social-config.local.js');
    configuracao = override.default;
  } catch {
    // Sem configuração local válida, o módulo social permanece desabilitado.
  }
}

const firebase = configuracao?.firebase;
const projectId = firebase?.projectId;

export const projetoSocial =
  configuracao?.habilitado === true && local && location.origin === configuracao.origem &&
  typeof projectId === 'string' && /^[a-z][a-z0-9-]{4,28}[a-z0-9]$/.test(projectId) &&
  projectId !== 'lpf-autenticacao-teste' && !projectId.startsWith('demo-') &&
  firebase.authDomain === projectId + '.firebaseapp.com' &&
  typeof firebase.apiKey === 'string' && firebase.apiKey &&
  typeof firebase.appId === 'string' && firebase.appId
    ? Object.freeze({
        projectId,
        authDomain: firebase.authDomain,
        apiKey: firebase.apiKey,
        appId: firebase.appId,
      })
    : null;
