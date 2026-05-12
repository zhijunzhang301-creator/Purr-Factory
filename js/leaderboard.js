(function () {
  "use strict";

  var PLAYERS_KEY = "purrFactoryPlayers";
  var RESULTS_KEY = "purrFactoryResults";
  var STORED_SESSIONS_KEY = "purrFactoryStoredSessions";

  var samplePlayers = [
    { email: "whiskers@example.com", birthDate: "2001-04-12" },
    { email: "mittens@example.com", birthDate: "1999-09-03" },
    { email: "tabby@example.com", birthDate: "2002-01-25" },
    { email: "naps@example.com", birthDate: "2000-07-14" },
    { email: "paws@example.com", birthDate: "2001-11-30" },
    { email: "meow@example.com", birthDate: "1998-05-09" },
  ];

  var sampleResults = [
    result("whiskers@example.com", 420, 61, 4, 3, 180),
    result("mittens@example.com", 980, 102, 6, 5, 260),
    result("tabby@example.com", 650, 88, 5, 4, 210),
    result("naps@example.com", 720, 94, 5, 4, 240),
    result("paws@example.com", 1180, 127, 7, 6, 320),
    result("meow@example.com", 540, 73, 4, 3, 195),
  ];

  var params = new URLSearchParams(window.location.search);
  var email = (params.get("email") || "").trim().toLowerCase();
  var banner = document.getElementById("leaderboard-banner");
  var message = document.getElementById("leaderboard-message");
  var statsEl = document.getElementById("user-stats");
  var bodyEl = document.getElementById("leaderboard-body");

  seedStorage();
  saveSubmittedResult();
  render();

  function result(playerEmail, sessionPurrs, totalClicks, totalUpgrades, achievements, seconds) {
    return {
      id: "sample-" + playerEmail,
      email: playerEmail,
      sessionPurrs: sessionPurrs,
      lifetimePurrs: sessionPurrs,
      totalClicks: totalClicks,
      totalUpgrades: totalUpgrades,
      achievementsUnlocked: achievements,
      sessionSeconds: seconds,
      playedAt: "2026-03-26T12:00:00.000Z",
    };
  }

  function seedStorage() {
    var players = readJson(PLAYERS_KEY, []);
    var results = readJson(RESULTS_KEY, []);
    var playerEmails = new Set(players.map(function (player) { return player.email; }));
    var resultIds = new Set(results.map(function (item) { return item.id; }));

    samplePlayers.forEach(function (player) {
      if (!playerEmails.has(player.email)) {
        players.push(player);
      }
    });

    sampleResults.forEach(function (item) {
      if (!resultIds.has(item.id)) {
        results.push(item);
      }
    });

    writeJson(PLAYERS_KEY, players);
    writeJson(RESULTS_KEY, results);
  }

  function saveSubmittedResult() {
    var sessionId = params.get("session_id");

    if (!isValidEmail(email) || !sessionId) {
      message.textContent = "Here are the latest stats for Purr Factory.";
      return;
    }

    var storedSessions = readJson(STORED_SESSIONS_KEY, []);
    if (storedSessions.indexOf(sessionId) !== -1) {
      message.textContent = "This session is already saved. Here are the latest stats.";
      return;
    }

    var item = {
      id: sessionId,
      email: email,
      sessionPurrs: readInt("session_purrs"),
      lifetimePurrs: readInt("lifetime_purrs"),
      totalClicks: readInt("total_clicks"),
      totalUpgrades: readInt("total_upgrades"),
      achievementsUnlocked: readInt("achievements_unlocked"),
      sessionSeconds: readInt("session_seconds"),
      playedAt: new Date().toISOString(),
    };

    var results = readJson(RESULTS_KEY, []);
    results.push(item);
    writeJson(RESULTS_KEY, results);

    storedSessions.push(sessionId);
    writeJson(STORED_SESSIONS_KEY, storedSessions);

    message.textContent = "Your latest Purr Factory session has been saved successfully.";
    banner.classList.remove("status-error");
    banner.classList.add("status-success");
  }

  function render() {
    var players = readJson(PLAYERS_KEY, []);
    var results = readJson(RESULTS_KEY, []);
    var statsByEmail = aggregate(players, results);
    var userStats = statsByEmail[email];

    renderUserStats(userStats);
    renderLeaderboard(Object.keys(statsByEmail).map(function (key) {
      return statsByEmail[key];
    }));
  }

  function aggregate(players, results) {
    var stats = {};

    players.forEach(function (player) {
      stats[player.email] = blankStats(player.email);
    });

    results.forEach(function (item) {
      if (!stats[item.email]) {
        stats[item.email] = blankStats(item.email);
      }
      var row = stats[item.email];
      row.gamesPlayed++;
      row.totalSessionPurrs += Number(item.sessionPurrs) || 0;
      row.bestSessionPurrs = Math.max(row.bestSessionPurrs, Number(item.sessionPurrs) || 0);
      row.totalClicks += Number(item.totalClicks) || 0;
      row.totalUpgrades += Number(item.totalUpgrades) || 0;
      row.bestAchievementCount = Math.max(row.bestAchievementCount, Number(item.achievementsUnlocked) || 0);
      row.totalSeconds += Number(item.sessionSeconds) || 0;
    });

    Object.keys(stats).forEach(function (key) {
      var row = stats[key];
      row.averageSessionPurrs = row.gamesPlayed > 0
        ? Math.round(row.totalSessionPurrs / row.gamesPlayed)
        : 0;
    });

    return stats;
  }

  function blankStats(playerEmail) {
    return {
      email: playerEmail,
      gamesPlayed: 0,
      totalSessionPurrs: 0,
      averageSessionPurrs: 0,
      bestSessionPurrs: 0,
      totalClicks: 0,
      totalUpgrades: 0,
      bestAchievementCount: 0,
      totalSeconds: 0,
    };
  }

  function renderUserStats(stats) {
    if (!stats) {
      statsEl.innerHTML = '<p class="page-copy">No player stats are available because no valid email address was provided.</p>';
      return;
    }

    statsEl.innerHTML = [
      statPill(stats.gamesPlayed, "Games Played"),
      statPill(stats.averageSessionPurrs, "Avg Session Purrs"),
      statPill(stats.bestSessionPurrs, "Best Session"),
      statPill(stats.totalSessionPurrs, "Lifetime Session Purrs"),
      statPill(stats.totalClicks, "Lifetime Clicks"),
      statPill(stats.totalUpgrades, "Upgrades Bought"),
      statPill(stats.bestAchievementCount, "Best Achievement Count"),
      statPill(stats.totalSeconds + "s", "Time Played"),
    ].join("");
  }

  function renderLeaderboard(rows) {
    rows.sort(function (a, b) {
      return b.totalSessionPurrs - a.totalSessionPurrs
        || b.bestSessionPurrs - a.bestSessionPurrs
        || a.email.localeCompare(b.email);
    });

    bodyEl.innerHTML = rows.slice(0, 5).map(function (player, index) {
      return "<tr>" +
        "<td>" + (index + 1) + "</td>" +
        "<td>" + escapeHtml(player.email) + "</td>" +
        "<td>" + player.totalSessionPurrs + "</td>" +
        "<td>" + player.bestSessionPurrs + "</td>" +
        "<td>" + player.averageSessionPurrs + "</td>" +
        "<td>" + player.gamesPlayed + "</td>" +
        "<td>" + player.totalSeconds + "s</td>" +
      "</tr>";
    }).join("");
  }

  function statPill(value, label) {
    return '<div class="stat-pill"><span class="sp-val">' + escapeHtml(String(value)) + '</span><span class="sp-lbl">' + escapeHtml(label) + '</span></div>';
  }

  function readInt(name) {
    var value = Number.parseInt(params.get(name) || "0", 10);
    return Number.isFinite(value) && value > 0 ? value : 0;
  }

  function isValidEmail(value) {
    return /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+\.[A-Za-z0-9.-]+$/.test(value);
  }

  function readJson(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (error) {
      return fallback;
    }
  }

  function writeJson(key, value) {
    window.localStorage.setItem(key, JSON.stringify(value));
  }

  function escapeHtml(value) {
    return value.replace(/[&<>"']/g, function (char) {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;",
      }[char];
    });
  }
})();
