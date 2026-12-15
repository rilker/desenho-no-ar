/* =========================================================
   gestos.js — reconhece o gesto da mão e transforma em desenho
   Pontos da mão (MediaPipe): 0 = pulso, 4 = ponta do polegar,
   8 = ponta do indicador, 9 = base do dedo médio.
   ========================================================= */
"use strict";

/* ---------- classificador ---------- */
function dist(a, b) { var dx = a.x - b.x, dy = a.y - b.y; return Math.sqrt(dx * dx + dy * dy); }
function clamp01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }

/* 0 = dedo dobrado, 1 = dedo esticado */
function straightness(lm, base) {
  var seg = dist(lm[base], lm[base + 1]) + dist(lm[base + 1], lm[base + 2]) + dist(lm[base + 2], lm[base + 3]);
  var r = dist(lm[base], lm[base + 3]) / (seg || .001);
  return clamp01((r - .42) / .50);
}

/* retorna "punho" | "pinca" | "aberta" | "apontando" | null */
function classify(lm) {
  var idx = straightness(lm, 5), mid = straightness(lm, 9),
      ring = straightness(lm, 13), pinky = straightness(lm, 17);
  var palm = dist(lm[0], lm[9]) || .001;
  var pinch = dist(lm[4], lm[8]) / palm;
  var foldedAvg = ((1 - idx) + (1 - mid) + (1 - ring) + (1 - pinky)) / 4;
  var openAvg = (idx + mid + ring + pinky) / 4;

  if (foldedAvg > .72) return "punho";
  if (pinch < .38 && idx > .25) return "pinca";
  if (openAvg > .74) return "aberta";
  if (idx > .68 && mid < .45 && ring < .45 && pinky < .45) return "apontando";
  return null;
}

function gestureMode(g) {
  if (g === "pinca" || g === "apontando") return "desenhando";
  if (g === "punho") return "apagando";
  return "levantada"; /* aberta ou gesto não reconhecido: caneta levantada */
}

/* coordenadas da mão -> palco (vídeo "cover" + espelhado) */
function toStage(p) {
  var vw = video.videoWidth || 960, vh = video.videoHeight || 720;
  var scale = Math.max(W / vw, H / vh);
  var dw = vw * scale, dh = vh * scale;
  var ox = (W - dw) / 2, oy = (H - dh) / 2;
  return { x: W - (ox + p.x * dw), y: oy + p.y * dh };
}

/* ---------- rastreamento ---------- */
var candidate = null, candidateCount = 0; /* gesto precisa ficar estável alguns quadros */
var fistSince = 0, fistArmed = true;
var smoothTip = null;

function resetFist() {
  fistProgress = 0;
  fistSince = 0;
}

/* zera tudo que depende da mão estar visível */
function resetHandTracking() {
  state.gesture = null;
  state.handSeen = false;
  candidate = null;
  candidateCount = 0;
  smoothTip = null;
  endStroke();
  resetFist();
}

function onResults(results) {
  var now = performance.now();
  var lm = results.multiHandLandmarks && results.multiHandLandmarks[0];

  if (!lm) {
    if (now - state.lastSeenAt > GESTURE.HAND_LOST_MS && state.handSeen) {
      resetHandTracking();
      setMode("pronta");
      $("handPill").textContent = HAND_SEARCH_TEXT;
      updateStateLine();
    }
    return;
  }

  state.lastSeenAt = now;
  state.handSeen = true;
  updateGesture(classify(lm));
  updateTip(lm, now);

  if (state.mode === "desenhando") {
    if (!currentStroke) beginStroke(smoothTip.x, smoothTip.y);
    else extendStroke(smoothTip.x, smoothTip.y);
  } else if (state.mode === "apagando") {
    updateFist(lm, now);
  }
}

/* troca de modo só quando o gesto se repete por alguns quadros */
function updateGesture(gesture) {
  if (gesture === candidate) candidateCount++;
  else { candidate = gesture; candidateCount = 1; }

  if (candidateCount >= GESTURE.STABLE_FRAMES && gesture !== state.gesture) {
    state.gesture = gesture;
    var mode = gestureMode(gesture);
    if (mode !== "desenhando") endStroke();
    if (mode !== "apagando") { resetFist(); fistArmed = true; }
    setMode(mode);
  }
}

/* ponta da caneta: meio da pinça ou ponta do indicador, suavizada */
function updateTip(lm, now) {
  var tipLm = state.gesture === "pinca"
    ? { x: (lm[4].x + lm[8].x) / 2, y: (lm[4].y + lm[8].y) / 2 }
    : lm[8];
  var tip = toStage(tipLm);
  if (!smoothTip) {
    smoothTip = tip;
  } else {
    smoothTip = {
      x: smoothTip.x + (tip.x - smoothTip.x) * GESTURE.SMOOTHING,
      y: smoothTip.y + (tip.y - smoothTip.y) * GESTURE.SMOOTHING
    };
  }
  cursor = smoothTip;
  cursorSeenAt = now;
}

/* punho segurado: enche o anel e apaga tudo ao completar */
function updateFist(lm, now) {
  fistCenter = toStage(lm[9]);
  if (!(fistArmed && strokes.length)) { resetFist(); return; }
  if (!fistSince) fistSince = now;
  fistProgress = clamp01((now - fistSince) / GESTURE.FIST_HOLD_MS);
  if (fistProgress >= 1) {
    fistArmed = false;
    resetFist();
    clearAll(true);
  }
}
