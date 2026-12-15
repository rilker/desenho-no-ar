# Desenho no Ar por Câmera

Desenhe no ar com o dedo usando a câmera. O reconhecimento da mão roda no navegador (MediaPipe Hands) — a imagem da câmera nunca sai do aparelho.

**Gestos:** 🤏 pinça ou ☝️ apontar = desenhar · ✋ mão aberta = levantar a caneta · ✊ punho segurado 1 s = apagar tudo.
Sem câmera, dá para desenhar com o dedo ou o mouse.

**Usar online:** https://rilker.github.io/desenho-no-ar/

## Como usar
Abra o `index.html` no navegador (Chrome/Edge). Na primeira vez precisa de internet para baixar o MediaPipe.

## Estrutura
```
index.html          página
css/estilo.css      estilos
js/config.js        cores, grossuras e ajustes
js/estado.js        estado global e textos da tela
js/desenho.js       canvas, traços, desfazer/limpar, salvar PNG
js/ferramentas.js   paleta e botões
js/efeitos.js       brilhos, cursor e anel do punho
js/gestos.js        reconhecimento dos gestos da mão
js/camera.js        câmera + MediaPipe
js/ponteiro.js      desenho com dedo/mouse
js/main.js          inicialização
```
