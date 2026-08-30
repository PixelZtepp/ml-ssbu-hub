document.addEventListener("DOMContentLoaded", () => {
    loadSeasons();
});

async function loadSeasons() {

    const container =
        document.getElementById("seasonsContainer");

    const emptyMessage =
        document.getElementById("seasonsEmpty");

    try {

        const seasons = await MLHub.getSeasons();

        container.replaceChildren();

        if (seasons.length === 0) {

            emptyMessage.hidden = false;

            return;
        }

        emptyMessage.hidden = true;

        seasons.forEach((season) => {

            const card = createSeasonCard(season);

            container.appendChild(card);
        });

    } catch (error) {

        console.error(
            "Error al cargar las temporadas:",
            error
        );

        container.innerHTML = `
            <div class="seasonsError">
                <h3>No se pudieron cargar las temporadas</h3>
                <p>${error.message}</p>
            </div>
        `;
    }
}

function createSeasonCard(season) {

    const card =
        document.createElement("article");

    card.className = "seasonCard";

    const title =
        document.createElement("h3");

    title.textContent =
        season.name || "Temporada sin nombre";

    const dates =
        document.createElement("p");

    dates.className = "seasonDates";

    dates.textContent =
        formatSeasonDates(
            season.startDate,
            season.endDate
        );

    const stats =
        document.createElement("div");

    stats.className = "seasonStats";

    const players =
        createStat(
            season.stats?.players ?? 0,
            "Jugadores"
        );

    const sets =
        createStat(
            season.stats?.sets ?? 0,
            "Sets"
        );

    const games =
        createStat(
            season.stats?.games ?? 0,
            "Partidas"
        );

    stats.append(
        players,
        sets,
        games
    );

    const button =
        document.createElement("a");

    button.className = "seasonButton";

    button.href =
        `season.html?id=${encodeURIComponent(season.id)}`;

    button.textContent =
        "Ver temporada";

    card.append(
        title,
        dates,
        stats,
        button
    );

    return card;
}

function createStat(value, label) {

    const container =
        document.createElement("div");

    const number =
        document.createElement("strong");

    number.textContent = value;

    const text =
        document.createElement("span");

    text.textContent = label;

    container.append(
        number,
        text
    );

    return container;
}

function formatSeasonDates(startDate, endDate) {

    if (!startDate || !endDate) {
        return "Fechas no disponibles";
    }

    const start =
        parseLocalDate(startDate);

    const end =
        parseLocalDate(endDate);

    const formatter =
        new Intl.DateTimeFormat(
            "es-MX",
            {
                day: "numeric",
                month: "long",
                year: "numeric"
            }
        );

    return `${formatter.format(start)} — ${formatter.format(end)}`;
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