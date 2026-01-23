document.addEventListener('DOMContentLoaded', () => {
    loadTemplates();
});

// Variable para guardar los datos originales y poder filtrar
let allTemplates = [];

async function loadTemplates() {
    const grid = document.getElementById('templates-grid-container');

    try {
        const response = await fetch('assets/data/templates.json');
        allTemplates = await response.json();
        
        // Renderizar todo al inicio
        renderTemplates(allTemplates);

        // Activar botones de filtro
        setupFilters();

    } catch (error) {
        console.error("Error:", error);
        grid.innerHTML = '<p class="tech-font orange">ERROR_DB_CONNECTION</p>';
    }
}

function renderTemplates(templates) {
    const grid = document.getElementById('templates-grid-container');
    grid.innerHTML = '';

    templates.forEach(t => {
        const card = document.createElement('div');
        card.className = "card";

        card.innerHTML = `
    <div class="card-header tech-font">
        <span class="cyan">[${t.difficulty}]</span>
        <span>ID: ${t.id}</span>
    </div>
    <h3>${t.title}</h3>
    <p>${t.desc}</p>
    <div class="tags" style="margin-bottom:15px">
        <span class="tag">${t.hardware}</span>
        <span class="tag">${t.platform}</span>
    </div>
    
    <div style="display: flex; gap: 10px; margin-top: 15px;">
        <a href="doc.html?id=${t.id}" class="download-btn" style="background: transparent; color: #fff; border-color: #555;">
            LEER MANUAL 👁
        </a>
        
        <a href="${t.downloadUrl}" class="download-btn">
            DESCARGAR ↓
        </a>
    </div>
    `;
        grid.appendChild(card);
    });
}

function setupFilters() {
    const buttons = document.querySelectorAll('.filter-btn');
    
    buttons.forEach(btn => {
        btn.addEventListener('click', () => {
            // 1. Quitar clase active de todos
            buttons.forEach(b => b.classList.remove('active'));
            // 2. Activar el clickeado
            btn.classList.add('active');

            // 3. Filtrar datos
            const filterValue = btn.getAttribute('data-filter');
            
            if (filterValue === 'all') {
                renderTemplates(allTemplates);
            } else {
                // Filtrar si el hardware o la plataforma coinciden
                const filtered = allTemplates.filter(t => 
                    t.hardware.includes(filterValue) || 
                    t.platform.includes(filterValue)
                );
                renderTemplates(filtered);
            }
        });
    });
}