/* =========================================================
   config.js — constantes e ajustes do app
   ========================================================= */
"use strict";

/* Cores da paleta. "rainbow" e "glow" são cores especiais. */
var COLORS = [
  { name: "Vermelho",   value: "#ff4757" },
  { name: "Laranja",    value: "#f2762e" },
  { name: "Dourado",    value: "#ffb03a" },
  { name: "Amarelo",    value: "#ffd93b" },
  { name: "Verde",      value: "#2ed573" },
  { name: "Verde-água", value: "#2aa7b5" },
  { name: "Azul",       value: "#54a0ff" },
  { name: "Roxo",       value: "#a55eea" },
  { name: "Rosa",       value: "#fd79a8" },
  { name: "Branco",     value: "#ffffff" },
  { name: "Arco-íris",  value: "rainbow", css: "conic-gradient(#ff4757,#ffb03a,#ffd93b,#2ed573,#54a0ff,#a55eea,#ff4757)" },
  { name: "Brilho",     value: "glow",    css: "radial-gradient(circle at 50% 45%, #fff3d6 0%, #ffd166 45%, #f2762e 100%)" }
];

/* Grossuras do traço, em pixels */
var SIZES = [
  { name: "Fino",   value: 4 },
  { name: "Médio",  value: 8 },
  { name: "Grosso", value: 14 },
  { name: "Extra",  value: 22 }
];

/* MediaPipe Hands (carregado sob demanda quando liga a câmera) */
var MEDIAPIPE_BASE = "https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/";

var CAMERA_CONSTRAINTS = {
  video: { facingMode: "user", width: { ideal: 960 }, height: { ideal: 720 } },
  audio: false
};

/* Ajustes de gesto */
var GESTURE = {
  STABLE_FRAMES: 2,     /* quadros iguais antes de trocar de modo */
  HAND_LOST_MS: 600,    /* sem mão por esse tempo = mão sumiu */
  FIST_HOLD_MS: 1000,   /* segurar o punho para apagar tudo */
  SMOOTHING: 0.5        /* suavização da ponta do dedo (0..1) */
};

/* Limites do salvar PNG e dos brilhos */
var SAVE_MAX_SIDE = 1920;
var MAX_SPARKLES = 220;
