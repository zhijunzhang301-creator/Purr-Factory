window.addEventListener("load", function () {
  "use strict";

  var PLAYERS_KEY = "purrFactoryPlayers";
  var form = document.getElementById("login-form");
  var emailInput = document.getElementById("email");
  var birthDateInput = document.getElementById("birth_date");
  var feedback = document.getElementById("email-feedback");

  if (!form || !emailInput || !birthDateInput || !feedback) {
    return;
  }

  birthDateInput.max = new Date().toISOString().slice(0, 10);

  function getEmailError(value) {
    var trimmed = value.trim();

    if (trimmed === "") {
      return "Please enter your email address.";
    }
    if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+$/.test(trimmed)) {
      return "Your email address needs text before and after the @ symbol.";
    }
    if (!/[A-Za-z0-9]@[A-Za-z0-9-]+\.[A-Za-z0-9]/.test(trimmed)) {
      return "Your email address needs a dot after the @, like a@b.c.";
    }

    return "";
  }

  function getBirthDateError(value) {
    if (value === "") {
      return "Please enter your birth date.";
    }
    if (value > birthDateInput.max) {
      return "Birth date cannot be in the future.";
    }
    return "";
  }

  function validateForm() {
    var error = getEmailError(emailInput.value) || getBirthDateError(birthDateInput.value);
    emailInput.setCustomValidity(getEmailError(emailInput.value));
    birthDateInput.setCustomValidity(getBirthDateError(birthDateInput.value));
    feedback.textContent = error;
    feedback.classList.toggle("is-visible", error !== "");
    return error === "";
  }

  function readPlayers() {
    try {
      return JSON.parse(window.localStorage.getItem(PLAYERS_KEY) || "[]");
    } catch (error) {
      return [];
    }
  }

  function savePlayers(players) {
    window.localStorage.setItem(PLAYERS_KEY, JSON.stringify(players));
  }

  emailInput.addEventListener("input", validateForm);
  birthDateInput.addEventListener("input", validateForm);

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    if (!validateForm()) {
      return;
    }

    var email = emailInput.value.trim().toLowerCase();
    var birthDate = birthDateInput.value;
    var players = readPlayers();
    var existing = players.find(function (player) {
      return player.email === email;
    });

    if (existing && existing.birthDate !== birthDate) {
      feedback.textContent = "That email is already saved with a different birth date.";
      feedback.classList.add("is-visible");
      return;
    }

    if (!existing) {
      players.push({
        email: email,
        birthDate: birthDate,
      });
      savePlayers(players);
    }

    window.location.href = "play.html?email=" + encodeURIComponent(email);
  });
});
