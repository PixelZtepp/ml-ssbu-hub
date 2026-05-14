let players = [];
let scores = {};

// LOAD DATA

function loadData() {

    db.collection("ranking")
        .doc("data")
        .onSnapshot((doc) => {

            if (doc.exists) {

                const data = doc.data();

                players = data.players || [];
                scores = data.scores || {};
            }

            renderTop8();
        });
}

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

function renderTop8() {

    const ranking = getRankingData();

    const podium =
        document.getElementById("podiumContainer");

    const leaderboard =
        document.getElementById("leaderboardList");

    podium.innerHTML = "";
    leaderboard.innerHTML = "";

    // TOP 3

    const top3 = ranking.slice(0, 3);

    const podiumClasses = [
        "silverCard",
        "goldCard mainPodium",
        "bronzeCard"
    ];

    const podiumIcons = [
        "🥈 #2",
        "👑 #1",
        "🥉 #3"
    ];

    const podiumOrder = [
        top3[1],
        top3[0],
        top3[2]
    ];

    podiumOrder.forEach((player, index) => {

        if (!player) return;

        podium.innerHTML += `

        <div class="podiumCard ${podiumClasses[index]}">

            <span class="podiumPlace">
                ${podiumIcons[index]}
            </span>

            <img
                class="characterAvatar"
                src="assets/SplashArt/${player.name.toLowerCase()}.png">

            <h3>${player.name}</h3>

            <p>${player.wr}% WR</p>

        </div>
        `;
    });

    // 4-8

    ranking.slice(3, 8).forEach((player, index) => {

        leaderboard.innerHTML += `

        <div class="leaderboardItem">

            <span>#${index + 4}</span>

        <div class="leaderboardPlayer">

            <img
                class="stockIcon"
                src="assets/Stocks/${player.name.toLowerCase()}_s.png">

            <span>${player.name}</span>

        </div>

            <span>${player.wr}% WR</span>

        </div>
        `;
    });
}

loadData();