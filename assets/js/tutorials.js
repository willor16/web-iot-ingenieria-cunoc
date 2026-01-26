document.addEventListener('DOMContentLoaded', () => {
    loadTutorials();
});

let allTutorials = [];

async function loadTutorials() {
    const grid = document.getElementById('tutorials-grid');

    try {
        // Intentamos cargar el archivo JSON
        const response = await fetch('assets/data/tutorials.json');

        // Si hay error en la carga (archivo no existe), lanzamos error
        if (!response.ok) throw new Error("No se encontró tutorials.json");

        allTutorials = await response.json();

        renderTutorials(allTutorials);
        setupFilters();

    } catch (error) {
        console.error("Error:", error);
        // MENSAJE VISIBLE EN PANTALLA SI FALLA
        grid.innerHTML = `
            <div style="grid-column: 1/-1; color: red; border: 1px solid red; padding: 20px;">
                <p class="tech-font">ERROR CRÍTICO: NO SE PUDO CARGAR LA LISTA DE VIDEOS.</p>
                <small>Asegúrate de que existe el archivo: /assets/data/tutorials.json</small>
            </div>
        `;
    }
}

function renderTutorials(tutorials) {
    const grid = document.getElementById('tutorials-grid');
    grid.innerHTML = '';

    tutorials.forEach(tut => {
        const card = document.createElement('div');
        card.className = "card video-card"; // Clase extra para estilo

        // Truco: Obtener imagen de YouTube HQ
        const thumbUrl = `https://img.youtube.com/vi/${tut.youtubeId}/hqdefault.jpg`;

        // Verificamos que tags existan para evitar errores
        const firstTag = (tut.tags && tut.tags.length > 0) ? tut.tags[0] : 'IOT';

        card.innerHTML = `
            <div style="position: relative; border-bottom: 1px solid #333; margin-bottom: 15px;">
                <img src="${thumbUrl}" style="width: 100%; display: block; opacity: 0.8;">
                <div class="play-icon">▶</div>
            </div>

            <div class="card-header tech-font">
                <span class="orange">[${tut.level}]</span>
                <span>${firstTag}</span>
            </div>
            
            <h3 style="font-size: 1.1rem;">${tut.title}</h3>
            <p style="font-size: 0.85rem;">${tut.desc}</p>
            
            <a href="doc.html?id=${tut.id}&video=${tut.youtubeId}" class="download-btn" style="margin-top: auto;">
                VER TUTORIAL ►
            </a>
        `;
        grid.appendChild(card);
    });
}

function setupFilters() {
    const buttons = document.querySelectorAll('.filter-btn');

    buttons.forEach(btn => {
        btn.addEventListener('click', () => {
            buttons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filterValue = btn.getAttribute('data-filter');

            if (filterValue === 'all') {
                renderTutorials(allTutorials);
            } else {
                const filtered = allTutorials.filter(t => t.level === filterValue);
                renderTutorials(filtered);
            }
        });
    });
}