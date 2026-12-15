/* =========================================================
   ponteiro.js — desenhar sem câmera, com dedo ou mouse
   ========================================================= */
"use strict";

var pointerDrawing = false;

function stagePos(e) {
  var r = stage.getBoundingClientRect();
  return { x: e.clientX - r.left, y: e.clientY - r.top };
}

/* com a mão na câmera, o ponteiro não desenha */
function handIsDrawing() {
  return state.cameraOn && state.handSeen;
}

function onPointerDown(e) {
  if (handIsDrawing()) return;
  e.preventDefault();
  var p = stagePos(e);
  pointerDrawing = true;
  try { stage.setPointerCapture(e.pointerId); } catch (err) { /* ignora */ }
  cursor = p;
  cursorSeenAt = performance.now();
  setMode("desenhando");
  beginStroke(p.x, p.y);
}

function onPointerMove(e) {
  if (handIsDrawing()) return;
  var p = stagePos(e);
  cursor = p;
  cursorSeenAt = performance.now();
  if (pointerDrawing) extendStroke(p.x, p.y);
}

function onPointerEnd() {
  if (!pointerDrawing) return;
  pointerDrawing = false;
  endStroke();
  setMode(state.cameraOn ? "levantada" : "pronta");
}

function bindPointer() {
  stage.addEventListener("pointerdown", onPointerDown);
  stage.addEventListener("pointermove", onPointerMove);
  stage.addEventListener("pointerup", onPointerEnd);
  stage.addEventListener("pointercancel", onPointerEnd);
  stage.addEventListener("pointerleave", function () {
    if (!pointerDrawing) cursorSeenAt = 0; /* esconde o cursor */
  });
}
