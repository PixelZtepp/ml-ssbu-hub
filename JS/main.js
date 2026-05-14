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

            updateHomeStats();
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

                wr: wr.toFixed(2)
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

// HOME STATS

function updateHomeStats() {

    // PLAYERS

    document.getElementById("playersCount")
        .innerText = players.length;

    // SETS

    let uniqueSets = new Set();

    for (let key in scores) {

        let [p1, p2] = key.split("_");

        let sorted =
            [p1, p2]
                .sort()
                .join("_");

        uniqueSets.add(sorted);
    }

    document.getElementById("setsCount")
        .innerText = uniqueSets.size;

    // MATCHES

    document.getElementById("matchesCount")
        .innerText = Object.keys(scores).length;

    // LÍDER

    const ranking = getRankingData();

    updateFeaturedPlayer();
}

function updateFeaturedPlayer() {

    const ranking = getRankingData();

    if (ranking.length === 0) return;

    const topPlayer = ranking[0];

    // NOMBRE

    document.getElementById("featuredName")
        .innerText = topPlayer.name;

    document.getElementById("featuredAvatar")
        .src =
        `assets/SplashArt/${topPlayer.name.toLowerCase()}.png`;

    // WR

    document.getElementById("featuredWR")
        .innerText = topPlayer.wr + "%";

    // WINS

    document.getElementById("featuredWins")
        .innerText = topPlayer.wins;

    // RANK

    document.getElementById("featuredRank")
        .innerText = "#1";
}

loadData();