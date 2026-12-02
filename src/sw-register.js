
// Installs the game onto the phone. Only works over https or localhost, which is
// why opening the file directly still works but will not offer to install.
if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('./sw.js').catch(function () {});
  });
}
