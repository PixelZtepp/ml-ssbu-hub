// DATA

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

    const p1 = document.getElementById("p1");
    const p2 = document.getElementById("p2");

    // GUARDAR SELECCIÓN ACTUAL

    const selected1 = p1.value;
    const selected2 = p2.value;

    // LIMPIAR

    p1.innerHTML = '<option value="">Jugador 1</option>';
    p2.innerHTML = '<option value="">Jugador 2</option>';

    // RELLENAR

    const playersList =
        document.getElementById("playersList");

    playersList.innerHTML = "";

    players.forEach(player => {

        playersList.innerHTML += `
        <option value="${player}">
    `;
    });

    // RESTAURAR SELECCIÓN

    p1.value = selected1;
    p2.value = selected2;
}

loadData();

document
    .getElementById("p1")
    .addEventListener("change", renderMatrix);

document
    .getElementById("p2")
    .addEventListener("change", renderMatrix);

document
    .getElementById("clearSelectionBtn")
    .addEventListener("click", () => {

        document.getElementById("p1").value = "";
        document.getElementById("p2").value = "";

        renderMatrix();
    });