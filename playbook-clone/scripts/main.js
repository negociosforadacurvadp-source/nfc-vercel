/**
 * scripts/main.js — Entry point.
 *
 * Imported as <script type="module"> so all sub-modules resolve via
 * relative imports (no bundler). Every init function is safe to call
 * even if the target section isn't in the DOM — each does its own
 * null-check and early-return.
 */
import { initFaq } from "./faq.js";
import { initForm } from "./form.js?v=20261211srv";
import { initStats } from "./stats.js";
import { initFloatingCta } from "./floating-cta.js";
import { initCases } from "./cases.js";
import { initClients } from "./clients.js";
// ?v= — o servidor manda cache de 30 dias; bumpar junto com o ?v= do main.js no index.html
import { initExitIntent } from "./exit-intent.js?v=20261124perf";
import { initResults, initDestaques } from "./results.js?v=20260720cro";
import { initVsl } from "./vsl.js";

/**
 * Affordance de scroll do modal (mobile ≤560px): enquanto houver
 * opções abaixo do corte visível do scroller (.form-cards /
 * .form-step-scroll), a classe .has-more-below liga o fade sticky
 * definido em v2.css. Sem isso, o corte pode cair num gap entre
 * cards e a última opção ("Outro") fica invisível — P0 da auditoria
 * CRO de 2026-07.
 */
function initModalScrollHint() {
  const modal = document.getElementById("playbook-modal");
  if (!modal) return;
  const scrollers = modal.querySelectorAll(".form-cards, .form-step-scroll");
  if (!scrollers.length) return;

  const update = (el) => {
    const more = el.scrollHeight - el.scrollTop - el.clientHeight > 4;
    el.classList.toggle("has-more-below", more);
  };
  const updateAll = () => scrollers.forEach(update);

  scrollers.forEach((el) => {
    el.addEventListener("scroll", () => update(el), { passive: true });
  });
  // Reavalia quando o modal abre, o passo troca (hidden) ou a lista
  // é (re)hidratada pelo form.js.
  new MutationObserver(updateAll).observe(modal, {
    attributes: true,
    attributeFilter: ["data-open", "data-current-step", "hidden"],
    childList: true,
    subtree: true,
  });
  window.addEventListener("resize", updateAll, { passive: true });
  updateAll();
}

function boot() {
  // initForm runs first because it auto-wires every [data-open-modal]
  // opener (including the exit-popup CTA). initExitIntent runs after
  // so both click handlers coexist on the same button.
  initFaq();
  initForm();
  initStats();
  initFloatingCta();
  initCases();
  initClients();
  initExitIntent();
  initResults();
  initDestaques();
  initVsl();
  initModalScrollHint();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot, { once: true });
} else {
  boot();
}
