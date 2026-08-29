const MLHub = (() => {
    const RANKING_COLLECTION = "ranking";
    const RANKING_DOCUMENT = "data";
    const SEASONS_COLLECTION = "seasons";

    function subscribeRankingData(callback) {
        return db
            .collection(RANKING_COLLECTION)
            .doc(RANKING_DOCUMENT)
            .onSnapshot((doc) => {
                const data = doc.exists ? doc.data() : {};

                callback({
                    players: Array.isArray(data.players) ? data.players : [],
                    scores: data.scores || {},
                    playerStatus: data.playerStatus || {}
                });
            });
    }

    function saveRankingData(players, scores, playerStatus = {}) {
        return db
            .collection(RANKING_COLLECTION)
            .doc(RANKING_DOCUMENT)
            .set({
                players,
                scores,
                playerStatus
            });
    }

    function getSeason(seasonId) {
        return db
            .collection(SEASONS_COLLECTION)
            .doc(seasonId)
            .get()
            .then((doc) => {
                if (!doc.exists) {
                    return null;
                }

                return {
                    id: doc.id,
                    ...doc.data()
                };
            });
    }

    function subscribeSeason(seasonId, callback) {
        return db
            .collection(SEASONS_COLLECTION)
            .doc(seasonId)
            .onSnapshot((doc) => {
                if (!doc.exists) {
                    callback(null);
                    return;
                }

                callback({
                    id: doc.id,
                    ...doc.data()
                });
            });
    }

    function getSeasons() {
        return db
            .collection(SEASONS_COLLECTION)
            .orderBy("startDate", "desc")
            .get()
            .then((snapshot) =>
                snapshot.docs.map((doc) => ({
                    id: doc.id,
                    ...doc.data()
                }))
            );
    }

    function createSeasonSnapshot({
        id,
        name,
        startDate,
        endDate,
        players,
        scores,
        playerStatus
    }) {
        const ranking = calculateRanking(players, scores, 2);

        return db
            .collection(SEASONS_COLLECTION)
            .doc(id)
            .set({
                name,
                startDate,
                endDate,
                status: "closed",

                players,
                scores,
                playerStatus,

                stats: {
                    players: players.length,
                    sets: getUniqueSetsCount(scores),
                    games: getTotalGamesCount(scores)
                },

                ranking,

                createdAt: firebase.firestore.FieldValue.serverTimestamp(),
                closedAt: firebase.firestore.FieldValue.serverTimestamp()
            });
    }

    function getScoreKey(playerA, playerB) {
        return `${playerA}_${playerB}`;
    }

    function parseScore(score) {
        if (typeof score !== "string") return null;

        const parts = score.split("-");
        if (parts.length !== 2) return null;

        const [a, b] = parts.map((value) => Number(value.trim()));
        if (!Number.isFinite(a) || !Number.isFinite(b)) return null;

        return { a, b };
    }

    function formatScore(a, b) {
        return `${a}-${b}`;
    }

    function calculateRanking(players, scores, precision = 1) {
        const stats = {};

        players.forEach((player) => {
            stats[player] = {
                wins: 0,
                losses: 0
            };
        });

        Object.entries(scores).forEach(([key, score]) => {
            const [player] = key.split("_");
            const parsedScore = parseScore(score);

            if (!stats[player] || !parsedScore) return;

            if (parsedScore.a > parsedScore.b) {
                stats[player].wins++;
            } else if (parsedScore.a < parsedScore.b) {
                stats[player].losses++;
            }
        });

        return Object.entries(stats)
            .map(([name, data]) => {
                const total = data.wins + data.losses;
                const wrValue = total > 0 ? (data.wins / total) * 100 : 0;

                return {
                    name,
                    wins: data.wins,
                    losses: data.losses,
                    wr: wrValue.toFixed(precision),
                    wrValue
                };
            })
            .sort((a, b) => b.wins - a.wins || b.wrValue - a.wrValue);
    }

    function getUniqueSetsCount(scores) {
        const uniqueSets = new Set();

        Object.keys(scores).forEach((key) => {
            const sortedKey = key
                .split("_")
                .sort()
                .join("_");

            uniqueSets.add(sortedKey);
        });

        return uniqueSets.size;
    }

    function getTotalGamesCount(scores) {
        const processedSets = new Set();
        let totalGames = 0;

        Object.entries(scores).forEach(([key, score]) => {
            const players = key.split("_");

            if (players.length !== 2) return;

            const uniqueKey = [...players]
                .sort()
                .join("_");

            if (processedSets.has(uniqueKey)) return;

            const parsedScore = parseScore(score);

            if (!parsedScore) return;

            totalGames += parsedScore.a + parsedScore.b;

            processedSets.add(uniqueKey);
        });

        return totalGames;
    }

    function getSplashPath(playerName) {
        return `ASSETS/SplashArt/${playerName.toLowerCase()}.png`;
    }

    function getStockPath(playerName) {
        return `ASSETS/Stocks/${playerName.toLowerCase()}_s.png`;
    }

    function createElement(tagName, options = {}) {
        const element = document.createElement(tagName);

        if (options.className) element.className = options.className;
        if (options.text !== undefined) element.textContent = options.text;
        if (options.src) element.src = options.src;
        if (options.alt !== undefined) element.alt = options.alt;

        return element;
    }

    function fillDatalist(datalist, players) {
        if (!datalist) return;

        const options = players.map((player) => {
            const option = createElement("option");
            option.value = player;
            return option;
        });

        datalist.replaceChildren(...options);
    }

    function setText(id, value) {
        const element = document.getElementById(id);
        if (element) element.textContent = value;
    }

    function setImage(id, src, alt = "") {
        const element = document.getElementById(id);

        if (!element) return;

        element.src = src;
        element.alt = alt;
    }

    function renderRankingMatrix(table, players, scores, selectedPlayers = []) {
        if (!table) return;

        const highlightedPlayers = new Set(selectedPlayers.filter(Boolean));

        table.textContent = "";

        const header = table.insertRow();
        header.insertCell();

        players.forEach((player) => {
            const th = createElement("th", { text: player });

            if (highlightedPlayers.has(player)) {
                th.classList.add("highlightHeader");
            }

            header.appendChild(th);
        });

        players.forEach((rowPlayer, rowIndex) => {
            const row = table.insertRow();
            const nameCell = createElement("th", { text: rowPlayer });

            if (highlightedPlayers.has(rowPlayer)) {
                nameCell.classList.add("highlightHeader");
            }

            row.appendChild(nameCell);

            players.forEach((colPlayer, colIndex) => {
                const cell = row.insertCell();
                const shouldHighlight =
                    highlightedPlayers.has(rowPlayer) ||
                    highlightedPlayers.has(colPlayer);

                if (rowIndex === colIndex) {
                    cell.classList.add("emptyCell");
                    return;
                }

                const score = scores[getScoreKey(rowPlayer, colPlayer)];
                const parsedScore = parseScore(score);

                if (score) {
                    cell.textContent = score;

                    if (parsedScore?.a > parsedScore?.b) {
                        cell.classList.add("winCell");
                    } else if (parsedScore?.a < parsedScore?.b) {
                        cell.classList.add("loseCell");
                    } else if (shouldHighlight) {
                        cell.classList.add("highlightCell");
                    }
                } else if (shouldHighlight) {
                    cell.classList.add("highlightCell");
                }
            });
        });
    }

    function isPlayerActive(playerName, playerStatus = {}) {
        return playerStatus[playerName] !== false;
    }

    function getActiveRanking(ranking, playerStatus = {}) {
        return ranking.filter((player) =>
            isPlayerActive(player.name, playerStatus)
        );
    }

    return {
        calculateRanking,
        createElement,
        fillDatalist,
        formatScore,
        getScoreKey,
        getSplashPath,
        getStockPath,
        getUniqueSetsCount,
        getTotalGamesCount,
        parseScore,
        renderRankingMatrix,
        saveRankingData,
        setImage,
        setText,
        getActiveRanking,
        isPlayerActive,
        subscribeRankingData,
        createSeasonSnapshot,
        getSeason,
        getSeasons,
        subscribeSeason
    };
})();
