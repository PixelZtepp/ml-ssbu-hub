let players = [];
let scores = {};

function loadData() {
    MLHub.subscribeRankingData((data) => {
        players = data.players;
        scores = data.scores;

        renderMatrix();
    });
}

function renderMatrix() {
    const table = document.querySelector(".rankingTable");
    const p1 = document.getElementById("p1");
    const p2 = document.getElementById("p2");

    MLHub.renderRankingMatrix(table, players, scores, [p1?.value, p2?.value]);
    updateSelectors();
}

function updateSelectors() {
    const p1 = document.getElementById("p1");
    const p2 = document.getElementById("p2");
    const playersList = document.getElementById("playersList");

    const selected1 = p1.value;
    const selected2 = p2.value;

    MLHub.fillDatalist(playersList, players);

    p1.value = selected1;
    p2.value = selected2;
}

document.getElementById("p1").addEventListener("input", renderMatrix);
document.getElementById("p2").addEventListener("input", renderMatrix);

document.getElementById("clearSelectionBtn").addEventListener("click", () => {
    document.getElementById("p1").value = "";
    document.getElementById("p2").value = "";

    renderMatrix();
});

loadData();
