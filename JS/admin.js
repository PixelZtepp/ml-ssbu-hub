// ADMIN

const isAdmin = true;

// DATA

let players = [];
let scores = {};

firebase.auth().onAuthStateChanged((user) => {

    if (user) {

        // TU CORREO ADMIN

        if (user.email === "luisangellc1510@gmail.com") {

            isAdmin = true;

            applyPermissions();
        }
    }
});

// SAVE

async function save() {

    await db.collection("ranking")
        .doc("data")
        .set({
            players,
            scores
        });
}

// DELETE

async function deletePlayer(playerName) {

    // ELIMINAR PLAYER

    players =
        players.filter(
            p => p !== playerName
        );

    // ELIMINAR SCORES

    for (let key in scores) {

        if (key.includes(playerName + "_") ||
            key.includes("_" + playerName)) {

            delete scores[key];
        }
    }

    await save();
}

// UPDATE

async function renamePlayer(oldName, newName) {

    if (!newName.trim()) return;

    // PLAYERS

    players = players.map(player =>

        player === oldName
            ? newName
            : player
    );

    // SCORES NUEVOS

    let updatedScores = {};

    for (let key in scores) {

        let [p1, p2] = key.split("_");

        if (p1 === oldName) p1 = newName;
        if (p2 === oldName) p2 = newName;

        updatedScores[p1 + "_" + p2] =
            scores[key];
    }

    scores = updatedScores;

    await save();
}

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

            renderMatrix();
        });
}

function renderMatrix() {

    const table = document.querySelector(".rankingTable");

    const selectedP1 = document.getElementById("p1")?.value;
    const selectedP2 = document.getElementById("p2")?.value;

    table.innerHTML = "";

    // HEADER

    let header = table.insertRow();

    header.insertCell();

    players.forEach(player => {

        let th = document.createElement("th");

        th.innerText = player;

        if (player === selectedP1 || player === selectedP2) {
            th.classList.add("highlightHeader");
        }

        header.appendChild(th);
    });

    // FILAS

    players.forEach((rowPlayer, i) => {

        let row = table.insertRow();

        let nameCell = document.createElement("th");

        nameCell.innerText = rowPlayer;

        if (rowPlayer === selectedP1 || rowPlayer === selectedP2) {
            nameCell.classList.add("highlightHeader");
        }

        row.appendChild(nameCell);

        players.forEach((colPlayer, j) => {

            let cell = row.insertCell();

            const shouldHighlight = (
                rowPlayer === selectedP1 ||
                rowPlayer === selectedP2 ||
                colPlayer === selectedP1 ||
                colPlayer === selectedP2
            );

            // DIAGONAL

            if (i === j) {

                cell.classList.add("emptyCell");

                return;
            }

            let key = rowPlayer + "_" + colPlayer;

            // SCORE

            if (scores[key]) {

                cell.innerText = scores[key];

                let [a, b] = scores[key]
                    .split("-")
                    .map(Number);

                if (a > b) {

                    cell.classList.add("winCell");
                }

                else if (a < b) {

                    cell.classList.add("loseCell");
                }

                else if (shouldHighlight) {

                    cell.classList.add("highlightCell");
                }
            } else if (shouldHighlight) {

                cell.classList.add("highlightCell");
            }
        });
    });

    updateSelectors();
    applyPermissions();
}

function getRankingData() {

    let stats = {};

    // INICIALIZAR JUGADORES

    players.forEach(player => {

        stats[player] = {
            wins: 0,
            losses: 0
        };
    });

    // RECORRER SCORES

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

    // FORMATEAR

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

    // ORDENAR

    ranking.sort((a, b) => {

        return (
            b.wins - a.wins ||
            b.wr - a.wr
        );
    });

    return ranking;
}

function updateSelectors() {

    const p1 =
        document.getElementById("p1");

    const p2 =
        document.getElementById("p2");

    const deleteSelect =
        document.getElementById("deletePlayerSelect");

    const renameSelect =
        document.getElementById("renamePlayerSelect");

    const playersList =
        document.getElementById("playersList");

    // GUARDAR VALORES ACTUALES

    const selected1 = p1.value;
    const selected2 = p2.value;

    const selectedDelete =
        deleteSelect.value;

    const selectedRename =
        renameSelect.value;

    // LIMPIAR LISTA

    playersList.innerHTML = "";

    // RELLENAR DATALIST

    players.forEach(player => {

        playersList.innerHTML += `
            <option value="${player}">
        `;
    });

    // RESTAURAR VALORES

    p1.value = selected1;
    p2.value = selected2;

    deleteSelect.value = selectedDelete;
    renameSelect.value = selectedRename;
}

function applyPermissions() {

    const scoreInput =
        document.getElementById("scoreInput");

    const saveBtn =
        document.getElementById("saveBtn");

    const resetBtn =
        document.getElementById("resetBtn");

    if (!isAdmin) {

        scoreInput.style.display = "none";

        saveBtn.style.display = "none";

        resetBtn.style.display = "none";
    }
}

function setupControls() {

    const saveBtn = document.getElementById("saveBtn");

    const addPlayerBtn =
        document.getElementById("addPlayerBtn");

    addPlayerBtn.addEventListener("click", async () => {

        const input =
            document.getElementById("newPlayerInput");

        const newPlayer =
            input.value.trim();

        // VALIDACIONES

        if (!newPlayer) return;

        if (players.some(p => p.toLowerCase() === newPlayer.toLowerCase())) {
            alert("Ese jugador ya existe.");

            return;
        }

        // AGREGAR

        players.push(newPlayer);

        // GUARDAR

        await save();

        // LIMPIAR INPUT

        input.value = "";
    });

    saveBtn.addEventListener("click", async () => {

        const p1 = document.getElementById("p1").value;
        const p2 = document.getElementById("p2").value;
        const score = document.getElementById("scoreInput").value;

        if (!p1 || !p2 || !score) return;

        if (p1 === p2) return;

        if (!score.includes("-")) return;

        let [a, b] = score.split("-").map(Number);

        const existingScore =
            scores[p1 + "_" + p2];

        if (existingScore) {

            const confirmOverwrite =
                confirm(
                    `Ya existe un resultado (${existingScore}). ¿Deseas sobrescribirlo?`
                );

            if (!confirmOverwrite) return;
        }

        scores[p1 + "_" + p2] = score;
        scores[p2 + "_" + p1] = b + "-" + a;

        await save();

        document.getElementById("scoreInput").value = "";
    });

    document.getElementById("p1").addEventListener("input", renderMatrix);
    document.getElementById("p2").addEventListener("input", renderMatrix);

    document
        .getElementById("resetBtn")
        .addEventListener("click", async () => {

            const p1 =
                document.getElementById("p1").value;

            const p2 =
                document.getElementById("p2").value;

            if (!p1 || !p2) return;

            // ELIMINAR AMBAS DIRECCIONES

            const existingScore =
                scores[p1 + "_" + p2];

            if (!existingScore) {
                alert("No existe un resultado entre esos jugadores.");

                return;
            }

            const confirmDelete =confirm(`¿Eliminar el resultado ${existingScore} entre ${p1} y ${p2}?`);

            if (!confirmDelete) return;

            delete scores[p1 + "_" + p2];
            delete scores[p2 + "_" + p1];

            // GUARDAR

            await save();

            // LIMPIAR INPUT

            document.getElementById("scoreInput")
                .value = "";
        });

    document
        .getElementById("clearSelectionBtn")
        .addEventListener("click", () => {

            document.getElementById("p1").value = "";
            document.getElementById("p2").value = "";

            renderMatrix();
        });

    // DELETE

    document
        .getElementById("deletePlayerBtn")
        .addEventListener("click", async () => {

            const player =
                document.getElementById("deletePlayerSelect")
                    .value;

            if (!player) return;

            const confirmDelete =
                confirm(
                    `¿Eliminar a ${player}?`
                );

            if (!confirmDelete) return;

            await deletePlayer(player);
        });

    // RENAME

    document
        .getElementById("renameBtn")
        .addEventListener("click", async () => {

            const oldName =
                document.getElementById("renamePlayerSelect")
                    .value;

            const newName =
                document.getElementById("renameInput")
                    .value;

            if (!oldName || !newName) return;

            if (players.some(p => p.toLowerCase() === newName.toLowerCase())) {
                alert("Ese nombre ya existe.");

                return;
            }

            const confirmRename = confirm(`¿Cambiar "${oldName}" por "${newName}"?`);

            if (!confirmRename) return;

            await renamePlayer(oldName, newName);

            document.getElementById("renameInput")
                .value = "";
        });
}

loadData();
setupControls();

document
    .getElementById("loginBtn")
    .addEventListener("click", login);

firebase.auth().onAuthStateChanged((user) => {

    const adminPanel =
        document.getElementById("adminPanel");

    if (!user) {

        adminPanel.style.display = "none";

        return;
    }

    if (
        user.email ===
        "luisangellc1510@gmail.com"
    ) {

        adminPanel.style.display = "block";
    }

    else {

        adminPanel.style.display = "none";
    }
});