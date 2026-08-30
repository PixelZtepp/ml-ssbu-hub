const ADMIN_EMAIL = "luisangellc1510@gmail.com";

let isAdmin = false;
let players = [];
let scores = {};
let playerStatus = {};

firebase.auth().onAuthStateChanged((user) => {
    isAdmin = Boolean(user && user.email === ADMIN_EMAIL);

    updateAdminVisibility();
});

async function save() {
    await MLHub.saveRankingData(players, scores, playerStatus);
}

async function deletePlayer(playerName) {
    players = players.filter((player) => player !== playerName);

    scores = Object.fromEntries(
        Object.entries(scores).filter(([key]) => {
            const [p1, p2] = key.split("_");

            return p1 !== playerName && p2 !== playerName;
        })
    );

    delete playerStatus[playerName];

    await save();
}

async function renamePlayer(oldName, newName) {
    const cleanName = newName.trim();
    if (!cleanName) return;

    players = players.map((player) =>
        player === oldName ? cleanName : player
    );

    scores = Object.fromEntries(
        Object.entries(scores).map(([key, score]) => {
            const [p1, p2] = key.split("_");
            const newKey = MLHub.getScoreKey(
                p1 === oldName ? cleanName : p1,
                p2 === oldName ? cleanName : p2
            );

            return [newKey, score];
        })
    );

    if (Object.prototype.hasOwnProperty.call(playerStatus, oldName)) {
        playerStatus[newName] = playerStatus[oldName];
        delete playerStatus[oldName];
    }

    await save();
}

function loadData() {
    MLHub.subscribeRankingData((data) => {
        players = data.players;
        scores = data.scores;
        playerStatus = data.playerStatus;

        renderMatrix();
    });
}

function renderMatrix() {
    const table = document.querySelector(".rankingTable");
    const p1 = document.getElementById("p1");
    const p2 = document.getElementById("p2");

    MLHub.renderRankingMatrix(table, players, scores, [p1?.value, p2?.value]);
    updateSelectors();
    applyPermissions();
}

function updateSelectors() {
    const p1 = document.getElementById("p1");
    const p2 = document.getElementById("p2");
    const deleteSelect = document.getElementById("deletePlayerSelect");
    const renameSelect = document.getElementById("renamePlayerSelect");
    const playersList = document.getElementById("playersList");

    const selected1 = p1.value;
    const selected2 = p2.value;
    const selectedDelete = deleteSelect.value;
    const selectedRename = renameSelect.value;

    const statusSelect = document.getElementById("statusPlayerSelect");
    const selectedStatus = statusSelect?.value || "";

    MLHub.fillDatalist(playersList, players);

    if (statusSelect) {
        statusSelect.value = selectedStatus;
    }

    updateStatusDisplay();

    p1.value = selected1;
    p2.value = selected2;
    deleteSelect.value = selectedDelete;
    renameSelect.value = selectedRename;
}

function applyPermissions() {
    ["scoreInput", "saveBtn", "resetBtn"].forEach((id) => {
        const element = document.getElementById(id);
        if (element) element.style.display = isAdmin ? "" : "none";
    });
}

function updateAdminVisibility() {
    const adminPanel = document.getElementById("adminPanel");

    if (adminPanel) {
        adminPanel.style.display = isAdmin ? "" : "none";
    }

    applyPermissions();
}

function updateStatusDisplay() {
    const playerName = document.getElementById("statusPlayerSelect").value;
    const badge = document.getElementById("playerStatusBadge");
    const button = document.getElementById("toggleStatusBtn");

    if (!playerName || !players.includes(playerName)) {
        badge.textContent = "Selecciona un jugador";
        badge.className = "statusBadge statusUnknown";

        button.textContent = "Cambiar estado";
        button.disabled = true;

        return;
    }

    const isActive =
        MLHub.isPlayerActive(playerName, playerStatus);

    badge.textContent =
        isActive ? "Activo" : "Inactivo";

    badge.className =
        `statusBadge ${isActive
            ? "statusActive"
            : "statusInactive"
        }`;

    button.textContent =
        isActive ? "Desactivar" : "Activar";

    button.disabled = false;
}

async function togglePlayerStatus() {
    const playerName =
        document.getElementById("statusPlayerSelect").value;

    if (!playerName || !players.includes(playerName)) {
        alert("Selecciona un jugador válido.");
        return;
    }

    const isActive =
        MLHub.isPlayerActive(playerName, playerStatus);

    const action =
        isActive ? "desactivar" : "activar";

    const confirmed = confirm(
        `¿Deseas ${action} a ${playerName}?`
    );

    if (!confirmed) return;

    playerStatus[playerName] = !isActive;

    await save();

    updateStatusDisplay();
}

function setupControls() {
    document.getElementById("addPlayerBtn").addEventListener("click", addPlayer);
    document.getElementById("saveBtn").addEventListener("click", saveScore);
    document.getElementById("resetBtn").addEventListener("click", resetScore);
    document.getElementById("p1").addEventListener("input", renderMatrix);
    document.getElementById("p2").addEventListener("input", renderMatrix);
    document.getElementById("closeSeasonBtn").addEventListener("click", closeSeason);
    document.getElementById("resetSeasonBtn").addEventListener("click",resetCurrentSeason);

    document.getElementById("clearSelectionBtn").addEventListener("click", () => {
        document.getElementById("p1").value = "";
        document.getElementById("p2").value = "";

        renderMatrix();
    });

    document
        .getElementById("deletePlayerBtn")
        .addEventListener("click", handleDeletePlayer);

    document
        .getElementById("renameBtn")
        .addEventListener("click", handleRenamePlayer);

    document
        .getElementById("statusPlayerSelect")
        .addEventListener("input", updateStatusDisplay);

    document
        .getElementById("toggleStatusBtn")
        .addEventListener("click", togglePlayerStatus);
}

async function addPlayer() {
    const input = document.getElementById("newPlayerInput");
    const newPlayer = input.value.trim();

    if (!newPlayer) return;

    if (players.some((player) => player.toLowerCase() === newPlayer.toLowerCase())) {
        alert("Ese jugador ya existe.");
        return;
    }

    players.push(newPlayer);
    playerStatus[newPlayer] = true;
    await save();

    input.value = "";
}

async function saveScore() {
    const p1 = document.getElementById("p1").value;
    const p2 = document.getElementById("p2").value;
    const scoreInput = document.getElementById("scoreInput");
    const parsedScore = MLHub.parseScore(scoreInput.value);

    if (!p1 || !p2 || !parsedScore || p1 === p2) return;

    const score = MLHub.formatScore(parsedScore.a, parsedScore.b);
    const existingScore = scores[MLHub.getScoreKey(p1, p2)];

    if (existingScore) {
        const confirmOverwrite = confirm(
            `Ya existe un resultado (${existingScore}). ¿Deseas sobrescribirlo?`
        );

        if (!confirmOverwrite) return;
    }

    scores[MLHub.getScoreKey(p1, p2)] = score;
    scores[MLHub.getScoreKey(p2, p1)] = MLHub.formatScore(
        parsedScore.b,
        parsedScore.a
    );

    await save();

    scoreInput.value = "";
}

async function resetScore() {
    const p1 = document.getElementById("p1").value;
    const p2 = document.getElementById("p2").value;

    if (!p1 || !p2) return;

    const scoreKey = MLHub.getScoreKey(p1, p2);
    const reverseScoreKey = MLHub.getScoreKey(p2, p1);
    const existingScore = scores[scoreKey];

    if (!existingScore) {
        alert("No existe un resultado entre esos jugadores.");
        return;
    }

    const confirmDelete = confirm(
        `¿Eliminar el resultado ${existingScore} entre ${p1} y ${p2}?`
    );

    if (!confirmDelete) return;

    delete scores[scoreKey];
    delete scores[reverseScoreKey];

    await save();

    document.getElementById("scoreInput").value = "";
}

async function handleDeletePlayer() {
    const player = document.getElementById("deletePlayerSelect").value;

    if (!player) return;

    const confirmDelete = confirm(`¿Eliminar a ${player}?`);
    if (!confirmDelete) return;

    await deletePlayer(player);
}

async function handleRenamePlayer() {
    const oldName = document.getElementById("renamePlayerSelect").value;
    const newNameInput = document.getElementById("renameInput");
    const newName = newNameInput.value.trim();

    if (!oldName || !newName) return;

    if (players.some((player) => player.toLowerCase() === newName.toLowerCase())) {
        alert("Ese nombre ya existe.");
        return;
    }

    const confirmRename = confirm(`¿Cambiar "${oldName}" por "${newName}"?`);
    if (!confirmRename) return;

    await renamePlayer(oldName, newName);

    newNameInput.value = "";
}

async function closeSeason() {
    if (!isAdmin) return;

    const id = document
        .getElementById("seasonId")
        .value
        .trim();

    const name = document
        .getElementById("seasonName")
        .value
        .trim();

    const startDate =
        document.getElementById("seasonStartDate").value;

    const endDate =
        document.getElementById("seasonEndDate").value;

    if (!id || !name || !startDate || !endDate) {
        alert("Completa todos los datos de la temporada.");
        return;
    }

    const confirmed = confirm(
        `¿Cerrar "${name}"?\n\n` +
        `Jugadores: ${players.length}\n` +
        `Sets: ${MLHub.getUniqueSetsCount(scores)}\n` +
        `Partidas: ${MLHub.getTotalGamesCount(scores)}`
    );

    if (!confirmed) return;

    try {
        await MLHub.createSeasonSnapshot({
            id,
            name,
            startDate,
            endDate,
            players,
            scores,
            playerStatus
        });

        alert("Temporada guardada correctamente.");
    } catch (error) {
        console.error("Error al guardar temporada:", error);

        alert(
            "Ocurrió un error al guardar la temporada:\n\n" +
            error.message
        );
    }
}

async function resetCurrentSeason() {
    if (!isAdmin) return;

    const setsCount =
        MLHub.getUniqueSetsCount(scores);

    const gamesCount =
        MLHub.getTotalGamesCount(scores);

    const confirmed = confirm(
        "¿Iniciar una nueva temporada?\n\n" +
        "Se conservarán:\n" +
        "• Todos los jugadores\n" +
        "• El estado activo/inactivo de cada jugador\n\n" +
        "Se eliminarán del ranking actual:\n" +
        `• ${setsCount} sets\n` +
        `• ${gamesCount} partidas\n` +
        "• Todos los resultados de la matriz\n" +
        "• Todas las estadísticas competitivas\n\n" +
        "La temporada histórica guardada NO será modificada.\n\n" +
        "Esta acción no se puede deshacer."
    );

    if (!confirmed) return;

    const secondConfirmation = confirm(
        "Confirmación final:\n\n" +
        "¿Seguro que deseas vaciar todos los resultados actuales?"
    );

    if (!secondConfirmation) return;

    try {
        // Conservamos players y playerStatus.
        // Solo reiniciamos los resultados.
        scores = {};

        await MLHub.saveRankingData(
            players,
            scores,
            playerStatus
        );

        alert(
            "Nueva temporada preparada correctamente.\n\n" +
            `Jugadores conservados: ${players.length}\n` +
            "Los estados activo/inactivo también se conservaron."
        );

    } catch (error) {
        console.error(
            "Error al iniciar nueva temporada:",
            error
        );

        alert(
            "No se pudo iniciar la nueva temporada:\n\n" +
            error.message
        );
    }
}

loadData();
setupControls();
updateAdminVisibility();

document.getElementById("loginBtn").addEventListener("click", login);
