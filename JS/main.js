let players = [];
let scores = {};
let playerStatus = {};

function loadData() {
    MLHub.subscribeRankingData((data) => {
        players = data.players;
        scores = data.scores;
        playerStatus = data.playerStatus;

        updateHomeStats();
    });
}

function updateHomeStats() {
    MLHub.setText("playersCount", players.length);
    MLHub.setText("setsCount", MLHub.getUniqueSetsCount(scores));
    MLHub.setText("matchesCount", MLHub.getTotalGamesCount(scores));

    const ranking = MLHub.calculateRanking(players, scores, 2);

    const activeRanking = MLHub.getActiveRanking(ranking, playerStatus);

    updateFeaturedPlayer(activeRanking);
}

function updateFeaturedPlayer(ranking) {
    if (ranking.length === 0) {
        MLHub.setText("featuredName", "Sin jugador activo");
        MLHub.setText("featuredWR", "0%");
        MLHub.setText("featuredWins", "0");
        MLHub.setText("featuredRank", "#-");

        return;
    }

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
