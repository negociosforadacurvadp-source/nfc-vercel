/* site.js — interações da página (FAQ, modal com formulário em etapas,
   botão flutuante, popup de saída). Sem dependências. */
(function () {
  "use strict";

  /* ---------- FAQ (acordeão) ---------- */
  document.querySelectorAll(".accordion-item").forEach(function (item) {
    var btn = item.querySelector(".accordion-trigger");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var open = item.getAttribute("data-open") === "true";
      item.setAttribute("data-open", open ? "false" : "true");
      btn.setAttribute("aria-expanded", open ? "false" : "true");
    });
  });

  /* ---------- Botão flutuante (aparece depois do hero) ---------- */
  var floating = document.getElementById("floating-cta");
  var hero = document.getElementById("topo");
  if (floating && hero && "IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      floating.setAttribute("aria-hidden", entries[0].isIntersecting ? "true" : "false");
    }).observe(hero);
  }

  /* ---------- Formulário: opções de cada etapa ---------- */
  var OPTIONS = {
    "segmento-cards": { name: "segmento", items: [
      "Serviços B2B", "SaaS e Tecnologia", "Infoprodutos", "Agência e Marketing",
      "Saúde e Estética", "Educação", "Varejo e E-commerce", "Outro"] },
    "cargo-cards": { name: "cargo", items: [
      "Sócio ou fundador", "Diretor", "Gerente comercial", "Vendedor", "Outro"] },
    "receita-cards": { name: "receita", items: [
      "Até R$ 10 mil", "De R$ 10 mil a R$ 50 mil", "De R$ 50 mil a R$ 200 mil",
      "De R$ 200 mil a R$ 1 milhão", "Acima de R$ 1 milhão"] }
  };
  Object.keys(OPTIONS).forEach(function (id) {
    var box = document.getElementById(id);
    if (!box) return;
    var cfg = OPTIONS[id];
    box.innerHTML = cfg.items.map(function (label, i) {
      return '<label class="form-card"><input type="radio" name="' + cfg.name +
        '" value="' + label + '"' + (i === 0 ? "" : "") + '>' +
        '<span class="form-card-radio" aria-hidden="true"></span>' +
        '<span class="form-card-title">' + label + "</span></label>";
    }).join("");
    box.addEventListener("change", function () {
      box.querySelectorAll(".form-card").forEach(function (c) {
        c.classList.toggle("is-checked", c.querySelector("input").checked);
      });
      var step = box.closest(".form-step");
      var next = step && step.querySelector("[data-form-next]");
      if (next) next.disabled = false;
    });
  });

  /* ---------- Modal + etapas ---------- */
  var modal = document.getElementById("playbook-modal");
  var form = document.getElementById("playbook-form");
  var STEPS = ["1", "2", "3", "4"];
  var current = 0;

  function showStep(key) {
    if (!modal) return;
    modal.querySelectorAll(".form-step").forEach(function (s) {
      s.hidden = s.getAttribute("data-step") !== key;
    });
    var idx = STEPS.indexOf(key);
    modal.querySelectorAll(".modal-tab").forEach(function (t) {
      var n = STEPS.indexOf(t.getAttribute("data-step-tab"));
      t.setAttribute("data-state", key === "success" || n < idx ? "done" : n === idx ? "current" : "todo");
    });
    var bar = modal.querySelector("[data-form-progress-bar]");
    var pct = key === "success" ? 100 : ((idx + 1) / STEPS.length) * 100;
    if (bar) bar.style.width = pct + "%";
    var label = modal.querySelector("[data-form-progress-label]");
    if (label && idx >= 0) label.textContent = "Passo " + (idx + 1) + " de " + STEPS.length;
    modal.setAttribute("data-current-step", key);
  }

  function openModal() {
    if (!modal) return;
    closeExit();
    current = 0;
    showStep(STEPS[0]);
    modal.setAttribute("data-open", "true");
    document.documentElement.style.overflow = "hidden";
  }
  function closeModal() {
    if (!modal) return;
    modal.setAttribute("data-open", "false");
    document.documentElement.style.overflow = "";
  }

  document.querySelectorAll("[data-open-modal]").forEach(function (b) {
    b.addEventListener("click", openModal);
  });
  document.querySelectorAll("[data-close-modal]").forEach(function (b) {
    b.addEventListener("click", closeModal);
  });
  if (modal) {
    modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(); });
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { closeModal(); closeExit(); }
  });

  document.querySelectorAll("[data-form-next]").forEach(function (b) {
    b.addEventListener("click", function () {
      if (current < STEPS.length - 1) { current++; showStep(STEPS[current]); }
    });
  });
  document.querySelectorAll("[data-form-back]").forEach(function (b) {
    b.addEventListener("click", function () {
      if (current > 0) { current--; showStep(STEPS[current]); }
    });
  });

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = true;
      ["name", "email", "whatsapp"].forEach(function (n) {
        var input = form.elements[n];
        var err = form.querySelector('[data-error-for="' + n + '"]');
        var valid = input && input.value.trim() && (n !== "email" || /.+@.+\..+/.test(input.value));
        if (err) err.textContent = valid ? "" : "Preencha este campo corretamente.";
        if (!valid) ok = false;
      });
      if (!ok) return;
      /* Aqui entra o envio do lead para o seu CRM / planilha. */
      showStep("success");
    });
  }

  /* ---------- Popup de saída (desktop, uma vez por visita) ---------- */
  var exitPopup = document.getElementById("exit-popup");
  var exitShown = false;
  function closeExit() {
    if (!exitPopup) return;
    exitPopup.setAttribute("data-open", "false");
    exitPopup.hidden = true;
  }
  if (exitPopup) {
    document.addEventListener("mouseout", function (e) {
      if (exitShown || e.relatedTarget || e.clientY > 0) return;
      if (modal && modal.getAttribute("data-open") === "true") return;
      exitShown = true;
      exitPopup.hidden = false;
      requestAnimationFrame(function () { exitPopup.setAttribute("data-open", "true"); });
    });
    exitPopup.querySelectorAll("[data-exit-close]").forEach(function (b) {
      b.addEventListener("click", closeExit);
    });
    exitPopup.addEventListener("click", function (e) { if (e.target === exitPopup) closeExit(); });
  }

  /* ---------- Vídeos de depoimento (placeholder) ---------- */
  document.querySelectorAll(".result-play").forEach(function (b) {
    b.addEventListener("click", function () {
      var src = b.getAttribute("data-video-src");
      if (!src) return;
      var media = b.closest(".result-media");
      media.innerHTML = '<video controls autoplay playsinline src="' + src + '"></video>';
    });
  });
})();
