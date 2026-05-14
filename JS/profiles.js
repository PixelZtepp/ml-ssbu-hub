let players = [];
let scores = {};

// LOAD

function loadData() {

    db.collection("ranking")
        .doc("data")
        .onSnapshot((doc) => {

            if (doc.exists) {

                const data = doc.data();

                players = data.players || [];
                scores = data.scores || {};
            }

            updateSelector();
        });
}

// SELECTOR

function updateSelector() {

    const selector =
        document.getElementById("profileSelector");

    const list =
        document.getElementById("playersProfileList");

    list.innerHTML = "";

    players.forEach(player => {

        list.innerHTML += `
            <option value="${player}">
        `;
    });

    if(players.length > 0){

        selector.value = players[0];

        renderProfile(players[0]);
    }
}

document
    .getElementById("profileSelector")
    .addEventListener("input", (e) => {

        renderProfile(e.target.value);
    });

// RANKING

function getRankingData() {

    let stats = {};

    players.forEach(player => {

        stats[player] = {
            wins: 0,
            losses: 0
        };
    });

    for (let key in scores) {

        const [player] = key.split("_");

        const [a, b] = scores[key]
            .split("-")
            .map(Number);

        if (a > b) {
            stats[player].wins++;
        }

        else if (a < b) {
            stats[player].losses++;
        }
    }

    let ranking = Object.entries(stats)
        .map(([name, data]) => {

            const total =
                data.wins + data.losses;

            const wr =
                total > 0
                    ? (data.wins / total) * 100
                    : 0;

            return {

                name,

                wins: data.wins,

                losses: data.losses,

                wr: wr.toFixed(1)
            };
        });

    ranking.sort((a, b) => {

        return (
            b.wins - a.wins ||
            b.wr - a.wr
        );
    });

    return ranking;
}

// PROFILE

function renderProfile(playerName) {

    const ranking = getRankingData();

    const player =
        ranking.find(
            p => p.name === playerName
        );

    if (!player) return;

    // NAME

    document.getElementById("profileName")
        .innerText = player.name;

    document.getElementById("profileAvatar")
        .src =
        `assets/SplashArt/${player.name.toLowerCase()}.png`;

    // WR

    document.getElementById("profileWR")
        .innerText = player.wr + "%";

    // WINS

    document.getElementById("profileWins")
        .innerText = player.wins;

    // LOSSES

    document.getElementById("profileLosses")
        .innerText = player.losses;

    // RANK

    const rank =
        ranking.findIndex(
            p => p.name === player.name
        ) + 1;

    document.getElementById("profileRank")
        .innerText = `👑 #${rank} Global`;

    renderRivals(player.name);
    renderMatches(player.name);
    updateProgress(player.name);
}

// RIVALS

function renderRivals(playerName) {

    const grid =
        document.getElementById("rivalsGrid");

    grid.innerHTML = "";

    players.forEach(opponent => {

        if (opponent === playerName) return;

        const key =
            playerName + "_" + opponent;

        const played =
            scores[key];

        if (played) {

            grid.innerHTML += `
                <div class="playedRival">
                    ✅ ${opponent}
                </div>
            `;
        }

        else {

            grid.innerHTML += `
                <div class="pendingRival">
                    ❌ ${opponent}
                </div>
            `;
        }
    });
}

function renderMatches(playerName) {

    const matchesList =
        document.getElementById("matchesList");

    matchesList.innerHTML = "";

    let playerMatches = [];

    // RECORRER SCORES

    for (let key in scores) {

        const [p1, p2] = key.split("_");

        // SOLO MATCHES DEL PLAYER

        if (p1 !== playerName) continue;

        const score = scores[key];

        const [a, b] = score
            .split("-")
            .map(Number);

        playerMatches.push({

            opponent: p2,

            score,

            win: a > b
        });
    }

    // MOSTRAR

    playerMatches.forEach(match => {

        matchesList.innerHTML += `

        <div class="matchItem ${match.win ? "winMatch" : "loseMatch"}">

            <span>
                ${playerName} ${match.score} ${match.opponent}
            </span>

            <span>
                ${match.win ? "Victoria" : "Derrota"}
            </span>

        </div>
        `;
    });
}

function updateProgress(playerName) {

    let playedCount = 0;

    players.forEach(opponent => {

        if (opponent === playerName) return;

        const key =
            playerName + "_" + opponent;

        if (scores[key]) {

            playedCount++;
        }
    });

    // TOTAL POSIBLE

    const totalPossible =
        players.length - 1;

    // %

    const progress =
        totalPossible > 0
            ? (playedCount / totalPossible) * 100
            : 0;

    // TEXTO

    document.getElementById("progressText")
        .innerText =
        `${playedCount} / ${totalPossible}`;

    // BARRA

    document.getElementById("progressFill")
        .style.width = `${progress}%`;
}

// CHANGE

document
    .getElementById("profileSelector")
    .addEventListener("change", (e) => {

        renderProfile(e.target.value);
    });

loadData();