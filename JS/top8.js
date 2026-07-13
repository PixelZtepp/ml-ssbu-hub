let players = [];
let scores = {};
let playerStatus = {};

function loadData() {
    MLHub.subscribeRankingData((data) => {
        players = data.players;
        scores = data.scores;
        playerStatus = data.playerStatus;

        renderTop8();
    });
}

function renderTop8() {
    const fullRanking = MLHub.calculateRanking(players, scores);
    const ranking = MLHub.getActiveRanking(fullRanking, playerStatus);
    const podium = document.getElementById("podiumContainer");
    const leaderboard = document.getElementById("leaderboardList");

    podium.textContent = "";
    leaderboard.textContent = "";

    const podiumClasses = [
        "silverCard",
        "goldCard mainPodium",
        "bronzeCard"
    ];
    const podiumIcons = ["🥈 #2", "👑 #1", "🥉 #3"];
    const podiumOrder = [ranking[1], ranking[0], ranking[2]];

    podiumOrder.forEach((player, index) => {
        if (!player) return;

        podium.appendChild(
            createPodiumCard(player, podiumClasses[index], podiumIcons[index])
        );
    });

    ranking.slice(3, 8).forEach((player, index) => {
        leaderboard.appendChild(createLeaderboardItem(player, index + 4));
    });
}

function createPodiumCard(player, cardClass, placeLabel) {
    const card = MLHub.createElement("div", {
        className: `podiumCard ${cardClass}`
    });
    const record = MLHub.createElement("p");

    record.append(
        MLHub.createElement("span", {
            className: "winsText",
            text: `${player.wins}V`
        }),
        document.createTextNode("-"),
        MLHub.createElement("span", {
            className: "lossesText",
            text: `${player.losses}D`
        })
    );

    card.append(
        MLHub.createElement("span", {
            className: "podiumPlace",
            text: placeLabel
        }),
        MLHub.createElement("img", {
            className: "characterAvatar",
            src: MLHub.getSplashPath(player.name),
            alt: player.name
        }),
        MLHub.createElement("h3", { text: player.name }),
        MLHub.createElement("p", { text: `${player.wr}% WR` }),
        record
    );

    return card;
}

function createLeaderboardItem(player, position) {
    const item = MLHub.createElement("div", {
        className: "leaderboardItem"
    });
    const playerInfo = MLHub.createElement("div", {
        className: "leaderboardPlayer"
    });
    const record = MLHub.createElement("div", {
        className: "leaderboardRecord"
    });

    playerInfo.append(
        MLHub.createElement("img", {
            className: "stockIcon",
            src: MLHub.getStockPath(player.name),
            alt: player.name
        }),
        MLHub.createElement("span", { text: player.name })
    );

    record.append(
        MLHub.createElement("span", {
            className: "winsText",
            text: `${player.wins}V`
        }),
        document.createTextNode("-"),
        MLHub.createElement("span", {
            className: "lossesText",
            text: `${player.losses}D`
        })
    );

    item.append(
        MLHub.createElement("span", { text: `#${position}` }),
        playerInfo,
        record,
        MLHub.createElement("span", {
            className: "wrText",
            text: `${player.wr}% WR`
        })
    );

    return item;
}

loadData();
