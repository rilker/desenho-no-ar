/* =========================================================
   ferramentas.js — paleta, grossura e botões de ação
   ========================================================= */
"use strict";

function selectOnly(container, selector, btn) {
  container.querySelectorAll(selector).forEach(function (el) { el.classList.remove("selected"); });
  btn.classList.add("selected");
}

/* ---------- paleta de cores ---------- */
function buildPalette() {
  var palette = $("palette");
  COLORS.forEach(function (c) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "swatch" + (c === tool.color ? " selected" : "");
    b.style.background = c.css || c.value;
    b.setAttribute("aria-label", "Cor " + c.name);
    b.title = c.name;

    var tag = document.createElement("span");
    tag.className = "tag";
    tag.textContent = c.name;
    b.appendChild(tag);

    b.addEventListener("click", function () {
      tool.color = c;
      tool.eraser = false;
      selectOnly(palette, ".swatch", b);
      syncToolButtons();
      updateStateLine();
    });
    palette.appendChild(b);
  });
}

/* ---------- grossura do traço ---------- */
function buildSizes() {
  var sizesBox = $("sizes");
  SIZES.forEach(function (s) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "size-btn" + (s.value === tool.size ? " selected" : "");
    b.setAttribute("aria-label", "Traço " + s.name);

    var dot = document.createElement("span");
    dot.className = "dot";
    dot.style.width = dot.style.height = Math.min(26, s.value + 4) + "px";
    b.appendChild(dot);
    b.appendChild(document.createTextNode(s.name));

    b.addEventListener("click", function () {
      tool.size = s.value;
      selectOnly(sizesBox, ".size-btn", b);
      updateStateLine();
    });
    sizesBox.appendChild(b);
  });
}

/* ---------- estado dos botões ---------- */
function syncToolButtons() {
  var er = $("btnEraser");
  er.classList.toggle("selected", tool.eraser);
  er.setAttribute("aria-pressed", tool.eraser ? "true" : "false");
  er.textContent = tool.eraser ? "🧽 Borracha ligada" : "🧽 Borracha";
  $("btnUndo").disabled = !(strokes.length || lastCleared);
  $("btnClear").disabled = !strokes.length;
}

/* ---------- ações ---------- */
function bindActionButtons() {
  $("btnEraser").addEventListener("click", function () {
    tool.eraser = !tool.eraser;
    syncToolButtons();
    updateStateLine();
  });

  $("btnUndo").addEventListener("click", undo);
  $("btnSave").addEventListener("click", saveDrawing);

  /* Limpar pede confirmação: primeiro toque arma, segundo apaga */
  var clearBtn = $("btnClear"), clearArmTimer = null;
  function disarm() {
    clearBtn.classList.remove("confirm");
    clearBtn.textContent = "🗑️ Limpar";
  }
  clearBtn.addEventListener("click", function () {
    if (!clearBtn.classList.contains("confirm")) {
      clearBtn.classList.add("confirm");
      clearBtn.textContent = "⚠️ Apagar tudo?";
      clearArmTimer = setTimeout(disarm, 3000);
      return;
    }
    clearTimeout(clearArmTimer);
    disarm();
    clearAll(false);
  });
}
