/* =========================================================
   efeitos.js — brilhos, cursor da caneta e anel do punho
   (camada "fx", redesenhada a cada quadro)
   ========================================================= */
"use strict";

var sparkles = [];
var lastFrameAt = performance.now();

function spawnSparkles(x, y) {
  if (reducedMotion || tool.eraser) return;
  var color = penColor(70);
  for (var i = 0; i < 2; i++) {
    sparkles.push({
      x: x + (Math.random() - .5) * 10,
      y: y + (Math.random() - .5) * 10,
      vx: (Math.random() - .5) * 40,
      vy: -20 - Math.random() * 40,
      r: 1.5 + Math.random() * 2.5,
      life: 0,
      ttl: .45 + Math.random() * .35,
      color: color
    });
  }
  if (sparkles.length > MAX_SPARKLES) sparkles.splice(0, sparkles.length - MAX_SPARKLES);
}

function drawSparkles(dt) {
  sparkles = sparkles.filter(function (p) { return p.life < p.ttl; });
  sparkles.forEach(function (p) {
    p.life += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    fctx.save();
    fctx.globalAlpha = Math.max(0, 1 - p.life / p.ttl);
    fctx.fillStyle = p.color;
    fctx.shadowBlur = 8;
    fctx.shadowColor = p.color;
    fctx.beginPath();
    fctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    fctx.fill();
    fctx.restore();
  });
}

/* anel de contagem do punho */
function drawFistRing() {
  if (!(fistProgress > 0 && fistCenter)) return;
  fctx.save();
  fctx.lineWidth = 7;
  fctx.lineCap = "round";
  fctx.strokeStyle = "rgba(255,246,232,.25)";
  fctx.beginPath();
  fctx.arc(fistCenter.x, fistCenter.y, 44, 0, Math.PI * 2);
  fctx.stroke();
  fctx.strokeStyle = "#ff8a70";
  fctx.shadowBlur = 14;
  fctx.shadowColor = "#f2762e";
  fctx.beginPath();
  fctx.arc(fistCenter.x, fistCenter.y, 44, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * fistProgress);
  fctx.stroke();
  fctx.restore();
}

/* cursor da caneta */
function drawCursor(now) {
  if (!cursor || now - cursorSeenAt >= 900 || fistProgress !== 0) return;
  var r = Math.max(7, lineWidthOf(tool) / 2 + 3);
  var color = tool.eraser ? "#ffe9bd" : penColor(65);
  fctx.save();
  fctx.lineWidth = 3;
  fctx.strokeStyle = color;
  fctx.shadowBlur = 10;
  fctx.shadowColor = color;
  fctx.beginPath();
  fctx.arc(cursor.x, cursor.y, r, 0, Math.PI * 2);
  fctx.stroke();
  fctx.fillStyle = color;
  fctx.beginPath();
  fctx.arc(cursor.x, cursor.y, 2.5, 0, Math.PI * 2);
  fctx.fill();
  fctx.restore();
}

function fxFrame(now) {
  var dt = Math.min(.05, (now - lastFrameAt) / 1000);
  lastFrameAt = now;
  fctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  fctx.clearRect(0, 0, W, H);
  drawSparkles(dt);
  drawFistRing();
  drawCursor(now);
  requestAnimationFrame(fxFrame);
}

function startFxLoop() {
  requestAnimationFrame(fxFrame);
}
