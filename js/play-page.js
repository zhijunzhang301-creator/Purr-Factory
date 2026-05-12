(function () {
  "use strict";

  var params = new URLSearchParams(window.location.search);
  var email = (params.get("email") || "").trim().toLowerCase();
  var validEmail = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+\.[A-Za-z0-9.-]+$/.test(email);
  var missingPlayer = document.getElementById("missing-player");
  var gameContent = document.getElementById("game-content");
  var currentEmail = document.getElementById("current-player-email");

  if (!validEmail) {
    document.body.dataset.playerEmail = "";
    missingPlayer.classList.remove("hidden");
    gameContent.classList.add("hidden");
    return;
  }

  document.body.dataset.playerEmail = email;
  currentEmail.textContent = email;
})();
