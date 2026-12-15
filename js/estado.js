/* =========================================================
   estado.js — estado global, elementos da página e textos
   ========================================================= */
"use strict";

function $(id) { return document.getElementById(id); }

/* ---------- elementos ---------- */
var stage = $("stage");
var video = $("video");
var drawCanvas = $("draw"), dctx = drawCanvas.getContext("2d");
var fxCanvas = $("fx"), fctx = fxCanvas.getContext("2d");

var reducedMotion = window.matchMedia &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- estado ---------- */
/* ferramenta atual */
var tool = { color: COLORS[1], size: SIZES[1].value, eraser: false };
var hue = 20; /* matiz atual do arco-íris */

/* modo: "pronta" | "desenhando" | "levantada" | "apagando" */
var state = { cameraOn: false, handSeen: false, gesture: null, mode: "pronta", lastSeenAt: 0 };

/* traços em coordenadas 0..1 do palco, para redesenhar em qualquer tamanho */
var strokes = [], currentStroke = null, lastCleared = null;

/* cursor (ponta do dedo ou mouse) e contagem do punho */
var cursor = null, cursorSeenAt = 0;
var fistProgress = 0, fistCenter = null;

/* ---------- textos na tela ---------- */
function setStatus(msg, isErr) {
  var el = $("status");
  el.textContent = msg;
  el.classList.toggle("err", !!isErr);
}

function showFlashText(text) {
  var el = $("flash");
  el.textContent = text;
  el.classList.remove("show");
  void el.offsetWidth; /* reinicia a animação */
  el.classList.add("show");
}

function scrollToEl(el) {
  el.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "nearest" });
}

function toolLabel() {
  return tool.eraser ? "Borracha" : "cor " + tool.color.name;
}

/* cor atual da caneta (usada no cursor e nos brilhos) */
function penColor(lightness) {
  if (tool.color.value === "rainbow") return "hsl(" + hue + ",95%," + lightness + "%)";
  if (tool.color.value === "glow") return "#ffd166";
  return tool.color.value;
}

var HAND_SEARCH_TEXT = "Procurando sua mão… mostre a mão inteira ✋";

function updateStateLine() {
  var el = $("stateLine");
  if (state.mode === "desenhando")
    el.textContent = "✏️ Desenhando — " + toolLabel();
  else if (state.mode === "levantada")
    el.textContent = "✋ Caneta levantada — " + toolLabel() + " pronta";
  else if (state.mode === "apagando")
    el.textContent = "✊ Segure o punho para apagar tudo…";
  else if (state.cameraOn && !state.handSeen)
    el.textContent = "👋 Mostre a mão para a câmera — " + toolLabel() + " pronta";
  else
    el.textContent = "✏️ Caneta pronta — " + toolLabel();
}

function setMode(mode) {
  if (state.mode === mode) return;
  state.mode = mode;
  var pill = $("handPill");
  if (state.cameraOn) {
    if (mode === "desenhando") pill.textContent = "✏️ Desenhando";
    else if (mode === "levantada") pill.textContent = "✋ Caneta levantada";
    else if (mode === "apagando") pill.textContent = "✊ Segure para apagar tudo…";
    else if (!state.handSeen) pill.textContent = HAND_SEARCH_TEXT;
  }
  updateStateLine();
}
