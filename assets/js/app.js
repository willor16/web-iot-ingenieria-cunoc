document.addEventListener('DOMContentLoaded', () => {
    loadPortfolio();
});

async function loadPortfolio() {
    const grid = document.getElementById('project-grid-container');

    try {
        // Obtenemos los datos del JSON
        const response = await fetch('assets/data/projects.json');
        const projects = await response.json();

        if (grid) {
            grid.innerHTML = ''; // Limpiar loader

            projects.forEach(project => {
                // Crear el HTML de cada tarjeta
                const card = document.createElement('a');
                card.href = project.url;
                card.target = "_blank"; // Abrir en nueva pestaña
                card.className = "card";

                // Generar etiquetas HTML
                const tagsHtml = project.tech.map(t => `<span class="tag">${t}</span>`).join('');

                card.innerHTML = `
                <div class="card-header tech-font">
                    <span>ID: ${project.id}</span>
                    <span>${project.status} ●</span>
                </div>
                <h3>${project.title}</h3>
                <p>${project.desc}</p>
                <div class="tags">
                    ${tagsHtml}
                </div>
            `;

                grid.appendChild(card);
            });
        }


    } catch (error) {
        console.error("Error cargando proyectos:", error);
        grid.innerHTML = '<p class="tech-font orange">ERROR_FETCH_DATA // PLEASE REFRESH</p>';
    }
}