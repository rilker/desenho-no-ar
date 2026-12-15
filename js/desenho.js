/* =========================================================
   desenho.js — canvas, traços, desfazer/limpar e salvar PNG
   ========================================================= */
"use strict";

var W = 0, H = 0, DPR = 1;

function resizeCanvas() {
  DPR = Math.min(2, window.devicePixelRatio || 1);
  W = stage.clientWidth;
  H = stage.clientHeight;
  [drawCanvas, fxCanvas].forEach(function (c) {
    c.width = Math.round(W * DPR);
    c.height = Math.round(H * DPR);
  });
  redrawAll();
}

/* ---------- pintura ---------- */
function strokeStyle(st, point) {
  if (st.eraser) return { color: "rgba(0,0,0,1)", glow: 0 };
  if (st.color === "rainbow") return { color: "hsl(" + point.hue + ",95%,65%)", glow: 12 };
  if (st.color === "glow") return { color: "#ffd166", glow: 20 };
  return { color: st.color, glow: 7 };
}

/* prepara o contexto com a cor/brilho/modo do traço */
function applyStyle(ctx, st, point, scale) {
  var style = strokeStyle(st, point);
  ctx.globalCompositeOperation = st.eraser ? "destination-out" : "source-over";
  ctx.strokeStyle = style.color;
  ctx.fillStyle = style.color;
  if (style.glow && !st.eraser) {
    ctx.shadowBlur = style.glow * scale;
    ctx.shadowColor = style.color;
  }
}

function lineWidthOf(st) {
  return st.size * (st.eraser ? 2 : 1);
}

function paintSegment(ctx, st, a, b, scale) {
  ctx.save();
  applyStyle(ctx, st, b, scale);
  ctx.lineWidth = lineWidthOf(st) * scale;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(a.x * W * scale, a.y * H * scale);
  ctx.lineTo(b.x * W * scale, b.y * H * scale);
  ctx.stroke();
  ctx.restore();
}

function paintDot(ctx, st, p, scale) {
  ctx.save();
  applyStyle(ctx, st, p, scale);
  ctx.beginPath();
  ctx.arc(p.x * W * scale, p.y * H * scale, lineWidthOf(st) * scale / 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function paintStroke(ctx, st, scale) {
  if (st.points.length === 1) { paintDot(ctx, st, st.points[0], scale); return; }
  for (var i = 1; i < st.points.length; i++)
    paintSegment(ctx, st, st.points[i - 1], st.points[i], scale);
}

function redrawAll() {
  if (!W || !H) return;
  dctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  dctx.clearRect(0, 0, W, H);
  strokes.forEach(function (st) { paintStroke(dctx, st, 1); });
  $("stageEmpty").hidden = state.cameraOn || strokes.length > 0;
}

/* ---------- traço atual ---------- */
function beginStroke(x, y) {
  hue = (hue + 40) % 360;
  currentStroke = {
    color: tool.color.value, size: tool.size, eraser: tool.eraser,
    points: [{ x: x / W, y: y / H, hue: hue }]
  };
  strokes.push(currentStroke);
  lastCleared = null;
  dctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  paintDot(dctx, currentStroke, currentStroke.points[0], 1);
  $("stageEmpty").hidden = true;
  syncToolButtons();
}

function extendStroke(x, y) {
  if (!currentStroke) return;
  var pts = currentStroke.points, last = pts[pts.length - 1];
  var dx = x - last.x * W, dy = y - last.y * H;
  var d = Math.sqrt(dx * dx + dy * dy);
  if (d < 2) return; /* ignora tremidinhas */
  hue = (hue + d * 0.9) % 360;
  var p = { x: x / W, y: y / H, hue: hue };
  pts.push(p);
  dctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  paintSegment(dctx, currentStroke, last, p, 1);
  spawnSparkles(x, y);
}

function endStroke() {
  currentStroke = null;
  syncToolButtons();
}

/* ---------- limpar / desfazer ---------- */
function clearAll(showFlash) {
  if (!strokes.length) return;
  lastCleared = strokes;
  strokes = [];
  currentStroke = null;
  redrawAll();
  syncToolButtons();
  if (showFlash) showFlashText("Tela limpa! ✊");
  setStatus("Quadro limpo. Apertou sem querer? Toque em Desfazer para trazer o desenho de volta.");
}

function undo() {
  if (strokes.length) {
    strokes.pop();
    currentStroke = null;
    redrawAll();
    setStatus(strokes.length ? "Último traço desfeito." : "Desenho apagado traço a traço.");
  } else if (lastCleared) {
    strokes = lastCleared;
    lastCleared = null;
    redrawAll();
    setStatus("Desenho de volta! 🎨");
  }
  syncToolButtons();
  updateStateLine();
}

/* ---------- salvar PNG: só o desenho, sobre fundo escuro (sem a foto da câmera) ---------- */
function saveDrawing() {
  if (!strokes.length) {
    setStatus("Desenhe alguma coisa primeiro, depois toque em Salvar desenho. ✏️", true);
    scrollToEl(stage);
    return;
  }
  var scale = Math.min(2, SAVE_MAX_SIDE / Math.max(W, H)) || 1;
  if (scale < 1) scale = 1;

  var out = document.createElement("canvas");
  out.width = Math.round(W * scale);
  out.height = Math.round(H * scale);
  var octx = out.getContext("2d");
  paintBackground(octx, out.width, out.height);

  /* desenho numa camada separada, para a borracha não furar o fundo */
  var layer = document.createElement("canvas");
  layer.width = out.width;
  layer.height = out.height;
  var lctx = layer.getContext("2d");
  strokes.forEach(function (st) { paintStroke(lctx, st, scale); });
  octx.drawImage(layer, 0, 0);

  canvasToUrl(out, function (url) {
    downloadUrl(url, "desenho-no-ar.png");
    setStatus("Desenho salvo como imagem PNG! 💾 (só o desenho, sem a foto da câmera)");
    showFlashText("Salvo! 💾");
  });
}

function paintBackground(ctx, w, h) {
  var grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, "#0a2f3a");
  grad.addColorStop(1, "#051a21");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  var glow = ctx.createRadialGradient(w / 2, h * 1.15, 10, w / 2, h * 1.15, w * 0.7);
  glow.addColorStop(0, "rgba(242,118,46,.28)");
  glow.addColorStop(1, "rgba(242,118,46,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);
}

function canvasToUrl(canvas, cb) {
  if (canvas.toBlob) {
    canvas.toBlob(function (blob) {
      cb(blob ? URL.createObjectURL(blob) : canvas.toDataURL("image/png"));
    }, "image/png");
  } else {
    cb(canvas.toDataURL("image/png"));
  }
}

function downloadUrl(url, filename) {
  var a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}
