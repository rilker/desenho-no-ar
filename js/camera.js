/* =========================================================
   camera.js — liga/desliga a câmera e o MediaPipe Hands
   ========================================================= */
"use strict";

var stream = null, hands = null, rafId = null, sending = false;

function loadScript(src) {
  return new Promise(function (resolve, reject) {
    var s = document.createElement("script");
    s.src = src;
    s.onload = resolve;
    s.onerror = reject;
    document.head.appendChild(s);
  });
}

/* manda um quadro por vez para o MediaPipe */
function frameLoop() {
  if (!state.cameraOn) return;
  if (hands && video.readyState >= 2 && !sending) {
    sending = true;
    hands.send({ image: video }).then(
      function () { sending = false; },
      function () { sending = false; }
    );
  }
  rafId = requestAnimationFrame(frameLoop);
}

function stopStream() {
  if (stream) {
    stream.getTracks().forEach(function (t) { t.stop(); });
    stream = null;
  }
}

/* volta a tela para o estado "câmera desligada" */
function resetToCameraOff() {
  state.cameraOn = false;
  resetHandTracking();
  if (rafId) cancelAnimationFrame(rafId);
  stopStream();
  video.srcObject = null;
  video.hidden = true;
  $("handPill").hidden = true;
  $("btnStop").hidden = true;
  var btn = $("btnCamera");
  btn.hidden = false;
  btn.disabled = false;
  btn.textContent = "📷 Ligar câmera";
  setMode("pronta");
  redrawAll();
  updateStateLine();
}

function cameraFailed(msg) {
  resetToCameraOff();
  setStatus(msg, true);
  scrollToEl($("status"));
}

/* mensagem amigável para cada tipo de erro */
function cameraErrorMessage(err) {
  var noLib = "O reconhecimento da mão não carregou — ele precisa de internet na primeira vez. ";
  if (err && err.message === "hands-lib")
    return noLib + "Confira a conexão e toque em Ligar câmera de novo. Enquanto isso, desenhe no quadro com o dedo ou o mouse.";
  if (err && (err.name === "NotAllowedError" || err.name === "SecurityError"))
    return "A câmera não foi autorizada. Toque em Ligar câmera e permita o uso — ou desenhe sem câmera, com o dedo ou o mouse no quadro.";
  if (err && (err.name === "NotFoundError" || err.name === "OverconstrainedError"))
    return "Não encontrei uma câmera neste aparelho. Sem problema: desenhe no quadro com o dedo ou o mouse, com todas as cores e ferramentas.";
  if (err && err.name === "NotReadableError")
    return "A câmera está ocupada por outro aplicativo. Feche o outro app e tente de novo — ou desenhe sem câmera com o dedo ou o mouse.";
  if (!window.Hands)
    return noLib + "Confira a conexão e tente de novo, ou desenhe sem câmera com o dedo ou o mouse.";
  return "Não consegui ligar a câmera agora. Tente de novo, ou desenhe sem câmera com o dedo ou o mouse.";
}

function startCamera() {
  var btn = $("btnCamera");
  btn.disabled = true;
  btn.textContent = "Ligando a câmera…";
  setStatus("Pedindo permissão da câmera e carregando o reconhecimento da mão…");

  var mediaReady = (navigator.mediaDevices && navigator.mediaDevices.getUserMedia)
    ? navigator.mediaDevices.getUserMedia(CAMERA_CONSTRAINTS)
    : Promise.reject({ name: "NotFoundError" });
  var libReady = window.Hands ? Promise.resolve() : loadScript(MEDIAPIPE_BASE + "hands.js");

  /* guarda o stream mesmo se a biblioteca falhar, para poder desligar */
  mediaReady.then(function (s) { stream = s; }).catch(function () { /* tratado abaixo */ });

  Promise.all([mediaReady, libReady]).then(function (res) {
    stream = res[0];
    if (!window.Hands) throw new Error("hands-lib");
    video.srcObject = stream;
    return video.play();
  }).then(function () {
    hands = new window.Hands({ locateFile: function (file) { return MEDIAPIPE_BASE + file; } });
    hands.setOptions({ maxNumHands: 1, modelComplexity: 1, minDetectionConfidence: .6, minTrackingConfidence: .5 });
    hands.onResults(onResults);
    onCameraReady(btn);
  }).catch(function (err) {
    cameraFailed(cameraErrorMessage(err));
  });
}

function onCameraReady(btn) {
  state.cameraOn = true;
  video.hidden = false;
  $("stageEmpty").hidden = true;
  $("handPill").hidden = false;
  $("handPill").textContent = HAND_SEARCH_TEXT;
  $("btnStop").hidden = false;
  btn.hidden = true;
  btn.disabled = false;
  btn.textContent = "📷 Ligar câmera";
  resizeCanvas();
  setMode("pronta");
  updateStateLine();
  scrollToEl(stage);
  setStatus("Câmera ligada! Faça pinça 🤏 ou aponte o dedo ☝️ para desenhar. Mão aberta ✋ levanta a caneta, punho ✊ segurado apaga tudo. Sua imagem fica só no aparelho.");
  frameLoop();
}

function stopCamera() {
  resetToCameraOff();
  setStatus("Câmera desligada. Sua imagem nunca saiu do aparelho. Dá para continuar desenhando com o dedo ou o mouse.");
}
