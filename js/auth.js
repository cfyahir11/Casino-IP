
import { auth, db } from "./firebase-config.js";

import {
  signInWithEmailAndPassword,
  signOut,
  setPersistence,
  browserSessionPersistence
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

import {
  doc,
  getDoc
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

const form = document.getElementById("loginForm");
const employeeInput = document.getElementById("employeeNumber");
const passwordInput = document.getElementById("employeePassword");
const loginButton = document.getElementById("loginButton");
const loginMessage = document.getElementById("loginMessage");

// Habilitar la pantalla de acceso
loginButton.disabled = false;
loginMessage.textContent = "Ingresa tus datos de acceso.";

form.addEventListener("submit", async (event) => {

  event.preventDefault();

  const employeeNumber = employeeInput.value.trim();
  const password = passwordInput.value;

  if (!/^[0-9]+$/.test(employeeNumber)) {
    loginMessage.textContent = "Número de empleado inválido.";
    return;
  }

  loginButton.disabled = true;
  loginButton.textContent = "VERIFICANDO...";
  loginMessage.textContent = "Conectando con Casino IP...";

  try {

    // Correo interno utilizado para las pruebas
    const email = `${employeeNumber}@casino-ip.test`;

    await setPersistence(auth, browserSessionPersistence);

    // Autenticar colaborador
    const credential = await signInWithEmailAndPassword(
      auth,
      email,
      password
    );

    const uid = credential.user.uid;

    // Consultar perfil
    const userDoc = await getDoc(
      doc(db, "users", uid)
    );

    if (!userDoc.exists()) {
      throw new Error("Perfil no encontrado");
    }

    const userData = userDoc.data();

    if (
      userData.active !== true ||
      userData.employeeNumber !== employeeNumber
    ) {
      throw new Error("Acceso no autorizado");
    }

    // Consultar saldo de fichas
    const walletDoc = await getDoc(
      doc(db, "wallets", uid)
    );

    if (!walletDoc.exists()) {
      throw new Error("Saldo no encontrado");
    }

    const wallet = walletDoc.data();

    // Mostrar resultado de la prueba
    loginMessage.style.color = "#66e39a";

    loginMessage.textContent =
      `¡Bienvenido, ${userData.displayName}! ` +
      `Tienes ${wallet.chips} fichas disponibles.`;

  } catch (error) {

    console.error("Error de acceso:", error.code || error.message);

    loginMessage.style.color = "#ff7777";

    loginMessage.textContent =
      "No se pudo validar el acceso. Verifica tus datos.";

  } finally {

    // Cerrar la sesión al terminar esta prueba
    await signOut(auth).catch(console.error);

    passwordInput.value = "";
    loginButton.disabled = false;
    loginButton.textContent = "INGRESAR AL CASINO";

  }

});
