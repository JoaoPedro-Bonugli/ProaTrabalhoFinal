// Importar os serviços do Firebase
import { initializeApp } from
  "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

import { getAuth } from
  "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import { firebaseValidacao, projetoOficial } from './social-config.js';

const firebaseConfig = {
  apiKey: "AIzaSyC6kg6llX-Awhh1cGuLLaX_LUcC48QHAP8",
  authDomain: "lpf-autenticacao-teste.firebaseapp.com",
  projectId: projetoOficial,
  storageBucket: "lpf-autenticacao-teste.firebasestorage.app",
  messagingSenderId: "219503016037",
  appId: "1:219503016037:web:cbb1afd2604101eb812e8c"
};

// Inicializar o Firebase
const app = initializeApp(firebaseValidacao ?? firebaseConfig);

// Inicializar o serviço de autenticação
export const auth = getAuth(app);
