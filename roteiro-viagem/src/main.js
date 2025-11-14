// main.js

console.log("Aplicação iniciada");

// Registrar o Service Worker
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/sw.js")
      .then(() => console.log("SW registrado"))
      .catch((err) => console.log("Erro ao registrar o SW:", err));
  });
}
