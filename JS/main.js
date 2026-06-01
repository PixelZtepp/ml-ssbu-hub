let players = [];
let scores = {};

function loadData() {
    MLHub.subscribeRankingData((data) => {
        players = data.players;
        scores = data.scores;

        updateHomeStats();
    });
}

function updateHomeStats() {
    MLHub.setText("playersCount", players.length);
    MLHub.setText("setsCount", MLHub.getUniqueSetsCount(scores));
    MLHub.setText("matchesCount", Object.keys(scores).length);

    const ranking = MLHub.calculateRanking(players, scores, 2);
    updateFeaturedPlayer(ranking);
}

function updateFeaturedPlayer(ranking) {
    if (ranking.length === 0) return;

    const topPlayer = ranking[0];

    MLHub.setText("featuredName", topPlayer.name);
    MLHub.setImage(
        "featuredAvatar",
        MLHub.getSplashPath(topPlayer.name),
        topPlayer.name
    );
    MLHub.setText("featuredWR", `${topPlayer.wr}%`);
    MLHub.setText("featuredWins", topPlayer.wins);
    MLHub.setText("featuredRank", "#1");
}

loadData();
