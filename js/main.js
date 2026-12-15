/* =========================================================
   main.js — liga tudo
   ========================================================= */
"use strict";

buildPalette();
buildSizes();
bindActionButtons();
bindPointer();

$("btnCamera").addEventListener("click", startCamera);
$("btnStop").addEventListener("click", stopCamera);
window.addEventListener("resize", resizeCanvas);

resizeCanvas();
syncToolButtons();
updateStateLine();
startFxLoop();
