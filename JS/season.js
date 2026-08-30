document.addEventListener("DOMContentLoaded", () => {
    loadSeason();
});

async function loadSeason() {

    const params =
        new URLSearchParams(window.location.search);

    const seasonId =
        params.get("id");

    if (!seasonId) {

        showSeasonError(
            "No se especificó ninguna temporada."
        );

        return;
    }

    try {

        const season =
            await MLHub.getSeason(seasonId);

        if (!season) {

            showSeasonError(
                "La temporada solicitada no existe."
            );

            return;
        }

        renderSeason(season);

    } catch (error) {

        console.error(
            "Error al cargar temporada:",
            error
        );

        showSeasonError(error.message);
    }
}

function renderSeason(season) {

    document.title =
        `${season.name} | ML SSBU HUB`;

    MLHub.setText(
        "seasonTitle",
        season.name || "Temporada"
    );

    MLHub.setText(
        "seasonDates",
        formatSeasonDates(
            season.startDate,
            season.endDate
        )
    );

    MLHub.setText(
        "seasonPlayers",
        season.stats?.players ?? 0
    );

    MLHub.setText(
        "seasonSets",
        season.stats?.sets ?? 0
    );

    MLHub.setText(
        "seasonGames",
        season.stats?.games ?? 0
    );

    const {
        activeRanking,
        inactiveRanking
    } = getSeasonRanking(season);

    renderSeasonTop8(activeRanking);

    renderSeasonRanking(
        activeRanking,
        inactiveRanking
    );

    MLHub.renderRankingMatrix(
        document.getElementById("seasonMatrix"),
        season.players || [],
        season.scores || {}
    );

    document
        .getElementById("seasonMatrixSection")
        .hidden = false;

    document
        .getElementById("seasonContent")
        .hidden = false;
}

function getSeasonRanking(season) {
    let ranking;

    if (
        Array.isArray(season.ranking) &&
        season.ranking.length > 0
    ) {
        ranking = season.ranking;
    } else {
        ranking = MLHub.calculateRanking(
            season.players || [],
            season.scores || {}
        );
    }

    const playerStatus =
        season.playerStatus || {};

    const activeRanking =
        ranking.filter((player) =>
            MLHub.isPlayerActive(
                player.name,
                playerStatus
            )
        );

    const inactiveRanking =
        ranking.filter((player) =>
            !MLHub.isPlayerActive(
                player.name,
                playerStatus
            )
        );

    return {
        activeRanking,
        inactiveRanking
    };
}

function renderSeasonTop8(ranking) {

    const podium =
        document.getElementById("seasonPodium");

    const list =
        document.getElementById("seasonTop8List");

    podium.replaceChildren();
    list.replaceChildren();

    const podiumOrder = [
        ranking[1],
        ranking[0],
        ranking[2]
    ];

    const podiumClasses = [
        "silverCard",
        "goldCard mainPodium",
        "bronzeCard"
    ];

    const podiumLabels = [
        "🥈 #2",
        "👑 #1",
        "🥉 #3"
    ];

    podiumOrder.forEach(
        (player, index) => {

            if (!player) return;

            podium.appendChild(
                createSeasonPodiumCard(
                    player,
                    podiumClasses[index],
                    podiumLabels[index]
                )
            );
        }
    );

    ranking
        .slice(3, 8)
        .forEach((player, index) => {

            list.appendChild(
                createSeasonTop8Item(
                    player,
                    index + 4
                )
            );
        });
}

function createSeasonPodiumCard(
    player,
    cardClass,
    label
) {

    const card =
        MLHub.createElement(
            "div",
            {
                className:
                    `podiumCard ${cardClass}`
            }
        );

    const record =
        MLHub.createElement("p");

    record.append(
        MLHub.createElement(
            "span",
            {
                className: "winsText",
                text: `${player.wins}V`
            }
        ),
        document.createTextNode(" - "),
        MLHub.createElement(
            "span",
            {
                className: "lossesText",
                text: `${player.losses}D`
            }
        )
    );

    const image =
        MLHub.createElement(
            "img",
            {
                className: "characterAvatar",
                src: MLHub.getSplashPath(player.name),
                alt: player.name
            }
        );

    card.append(
        MLHub.createElement(
            "span",
            {
                className: "podiumPlace",
                text: label
            }
        ),

        image,

        MLHub.createElement(
            "h3",
            {
                text: player.name
            }
        ),

        MLHub.createElement(
            "p",
            {
                text: `${player.wr}% WR`
            }
        ),

        record
    );

    return card;
}

function createSeasonTop8Item(
    player,
    position
) {

    const item =
        MLHub.createElement(
            "div",
            {
                className:
                    "seasonTop8Item"
            }
        );

    const playerInfo =
        MLHub.createElement(
            "div",
            {
                className:
                    "seasonTop8Player"
            }
        );

    playerInfo.append(
        MLHub.createElement(
            "img",
            {
                className: "stockIcon",
                src: MLHub.getStockPath(player.name),
                alt: player.name
            }
        ),

        MLHub.createElement(
            "span",
            {
                text: player.name
            }
        )
    );

    item.append(

        MLHub.createElement(
            "strong",
            {
                text: `#${position}`
            }
        ),

        playerInfo,

        MLHub.createElement(
            "span",
            {
                className: "winsText",
                text: `${player.wins}V`
            }
        ),

        MLHub.createElement(
            "span",
            {
                className: "lossesText",
                text: `${player.losses}D`
            }
        ),

        MLHub.createElement(
            "span",
            {
                className: "wrText",
                text: `${player.wr}% WR`
            }
        )
    );

    return item;
}

function renderSeasonRanking(
    activeRanking,
    inactiveRanking
) {

    const body =
        document.getElementById(
            "seasonRankingBody"
        );

    body.replaceChildren();

    // JUGADORES ACTIVOS
    activeRanking.forEach(
        (player, index) => {

            const row =
                createRankingRow(
                    player,
                    `#${index + 1}`
                );

            body.appendChild(row);
        }
    );

    // JUGADORES INACTIVOS
    if (inactiveRanking.length > 0) {

        const separator =
            document.createElement("tr");

        separator.className =
            "inactiveRankingSeparator";

        const cell =
            document.createElement("td");

        cell.colSpan = 5;

        cell.textContent =
            "Jugadores inactivos — participación histórica";

        separator.appendChild(cell);

        body.appendChild(separator);

        inactiveRanking.forEach(
            (player) => {

                const row =
                    createRankingRow(
                        player,
                        "—",
                        true
                    );

                body.appendChild(row);
            }
        );
    }
}

function createRankingRow(
    player,
    position,
    inactive = false
) {

    const row =
        document.createElement("tr");

    if (inactive) {
        row.classList.add(
            "inactiveRankingRow"
        );
    }

    row.append(
        createTableCell(position),

        createPlayerTableCell(
            player,
            inactive
        ),

        createTableCell(
            player.wins,
            "winsText"
        ),

        createTableCell(
            player.losses,
            "lossesText"
        ),

        createTableCell(
            `${player.wr}%`,
            "wrText"
        )
    );

    return row;
}

function createTableCell(
    value,
    className = ""
) {

    const cell =
        document.createElement("td");

    cell.textContent = value;

    if (className) {
        cell.className = className;
    }

    return cell;
}

function createPlayerTableCell(
    player,
    inactive = false
) {

    const cell =
        document.createElement("td");

    const container =
        document.createElement("div");

    container.className =
        "seasonRankingPlayer";

    const image =
        MLHub.createElement(
            "img",
            {
                className: "stockIcon",
                src: MLHub.getStockPath(
                    player.name
                ),
                alt: player.name
            }
        );

    const name =
        document.createElement("span");

    name.textContent =
        player.name;

    container.append(
        image,
        name
    );

    if (inactive) {

        const badge =
            document.createElement("span");

        badge.className =
            "inactiveBadge";

        badge.textContent =
            "INACTIVO";

        container.appendChild(badge);
    }

    cell.appendChild(container);

    return cell;
}

function formatSeasonDates(
    startDate,
    endDate
) {

    if (!startDate || !endDate) {
        return "Fechas no disponibles";
    }

    const formatter =
        new Intl.DateTimeFormat(
            "es-MX",
            {
                day: "numeric",
                month: "long",
                year: "numeric"
            }
        );

    return (
        `${formatter.format(
            parseLocalDate(startDate)
        )} — ` +
        `${formatter.format(
            parseLocalDate(endDate)
        )}`
    );
}

function parseLocalDate(dateString) {

    const [year, month, day] =
        dateString
            .split("-")
            .map(Number);

    return new Date(
        year,
        month - 1,
        day
    );
}

function showSeasonError(message) {

    document
        .getElementById("seasonContent")
        .hidden = true;

    document
        .getElementById("seasonError")
        .hidden = false;

    document
        .getElementById("seasonMatrixSection")
        .hidden = true;

    MLHub.setText(
        "seasonTitle",
        "TEMPORADA NO DISPONIBLE"
    );

    MLHub.setText(
        "seasonErrorMessage",
        message
    );
}