/**
 * File: js/site.js
 * Description: Shared UI helpers used across PHP pages so the app keeps a
 *              consistent visual style outside the main game view.
 * Author: Bernice Zhang
 * Date: 2026-03
 */

window.addEventListener("load", function () {
  var pawLayer = document.getElementById("paw-layer");

  if (!pawLayer || pawLayer.dataset.ready === "true") {
    return;
  }

  pawLayer.dataset.ready = "true";

  var symbols = ["🐾", "🐾", "🐱", "✨"];
  for (var i = 0; i < 14; i++) {
    var el = document.createElement("div");
    el.className = "bg-paw";
    el.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    el.style.left = (Math.random() * 100) + "vw";
    var duration = 18 + Math.random() * 22;
    var delay = -(Math.random() * duration);
    el.style.animationDuration = duration + "s";
    el.style.animationDelay = delay + "s";
    el.style.fontSize = (0.8 + Math.random() * 1.2) + "rem";
    pawLayer.appendChild(el);
  }
});
