let players = [];
let scores = {};

function loadData() {
    MLHub.subscribeRankingData((data) => {
        players = data.players;
        scores = data.scores;

        updateSelector();
    });
}

function updateSelector() {
    const selector = document.getElementById("profileSelector");
    const list = document.getElementById("playersProfileList");
    const currentPlayer = selector.value;

    MLHub.fillDatalist(list, players);

    if (players.length === 0) {
        clearProfile();
        return;
    }

    const selectedPlayer = players.includes(currentPlayer)
        ? currentPlayer
        : players[0];

    selector.value = selectedPlayer;
    renderProfile(selectedPlayer);
}

function clearProfile() {
    MLHub.setText("profileName", "---");
    MLHub.setText("profileRank", "#- Global");
    MLHub.setText("profileWR", "0%");
    MLHub.setText("profileWins", "0");
    MLHub.setText("profileLosses", "0");
    MLHub.setText("progressText", "0 / 0");

    document.getElementById("progressFill").style.width = "0%";
    document.getElementById("rivalsGrid").textContent = "";
    document.getElementById("matchesList").textContent = "";
}

function renderProfile(playerName) {
    const ranking = MLHub.calculateRanking(players, scores);
    const player = ranking.find((item) => item.name === playerName);

    if (!player) {
        clearProfile();
        return;
    }

    const rank = ranking.findIndex((item) => item.name === player.name) + 1;

    MLHub.setText("profileName", player.name);
    MLHub.setImage(
        "profileAvatar",
        MLHub.getSplashPath(player.name),
        player.name
    );
    MLHub.setText("profileWR", `${player.wr}%`);
    MLHub.setText("profileWins", player.wins);
    MLHub.setText("profileLosses", player.losses);
    MLHub.setText("profileRank", `👑 #${rank} Global`);

    renderRivals(player.name);
    renderMatches(player.name);
    updateProgress(player.name);
}

function renderRivals(playerName) {
    const grid = document.getElementById("rivalsGrid");

    grid.textContent = "";

    players.forEach((opponent) => {
        if (opponent === playerName) return;

        const hasPlayed = Boolean(
            scores[MLHub.getScoreKey(playerName, opponent)]
        );
        const item = MLHub.createElement("div", {
            className: hasPlayed ? "playedRival" : "pendingRival",
            text: `${hasPlayed ? "✓" : "✕"} ${opponent}`
        });

        grid.appendChild(item);
    });
}

function renderMatches(playerName) {
    const matchesList = document.getElementById("matchesList");
    const playerMatches = Object.entries(scores)
        .filter(([key]) => key.split("_")[0] === playerName)
        .map(([key, score]) => {
            const [, opponent] = key.split("_");
            const parsedScore = MLHub.parseScore(score);

            return {
                opponent,
                score,
                win: parsedScore ? parsedScore.a > parsedScore.b : false
            };
        });

    matchesList.textContent = "";

    if (playerMatches.length === 0) {
        matchesList.appendChild(
            MLHub.createElement("div", {
                className: "matchItem",
                text: "Sin resultados registrados."
            })
        );
        return;
    }

    playerMatches.forEach((match) => {
        const item = MLHub.createElement("div", {
            className: `matchItem ${match.win ? "winMatch" : "loseMatch"}`
        });
        const score = MLHub.createElement("span", {
            text: `${playerName} ${match.score} ${match.opponent}`
        });
        const result = MLHub.createElement("span", {
            text: match.win ? "Victoria" : "Derrota"
        });

        item.append(score, result);
        matchesList.appendChild(item);
    });
}

function updateProgress(playerName) {
    const playedCount = players.filter((opponent) => {
        if (opponent === playerName) return false;

        return Boolean(scores[MLHub.getScoreKey(playerName, opponent)]);
    }).length;
    const totalPossible = players.length - 1;
    const progress =
        totalPossible > 0 ? (playedCount / totalPossible) * 100 : 0;

    MLHub.setText("progressText", `${playedCount} / ${totalPossible}`);
    document.getElementById("progressFill").style.width = `${progress}%`;
}

document
    .getElementById("profileSelector")
    .addEventListener("input", (event) => {
        renderProfile(event.target.value);
    });

loadData();
