document.addEventListener('DOMContentLoaded', () => {
    loadTutorials();
});

async function loadTutorials() {
    const grid = document.getElementById('tutorials-grid');

    try {
        const response = await fetch('assets/data/tutorials.json');
        const tutorials = await response.json();
        
        grid.innerHTML = '';

        tutorials.forEach(tut => {
            const card = document.createElement('div');
            card.className = "card video-card"; // Clase extra para estilo

            // Truco: Obtener imagen de YouTube HQ
            const thumbUrl = `https://img.youtube.com/vi/${tut.youtubeId}/hqdefault.jpg`;

            card.innerHTML = `
                <div style="position: relative; border-bottom: 1px solid #333; margin-bottom: 15px;">
                    <img src="${thumbUrl}" style="width: 100%; display: block; opacity: 0.8;">
                    <div class="play-icon">▶</div>
                </div>

                <div class="card-header tech-font">
                    <span class="orange">[${tut.level}]</span>
                    <span>${tut.tags[0]}</span>
                </div>
                
                <h3 style="font-size: 1.1rem;">${tut.title}</h3>
                <p style="font-size: 0.85rem;">${tut.desc}</p>
                
                <a href="doc.html?id=${tut.id}&video=${tut.youtubeId}" class="download-btn" style="margin-top: auto;">
                    VER TUTORIAL ►
                </a>
            `;
            grid.appendChild(card);
        });

    } catch (error) {
        console.error("Error:", error);
    }
}