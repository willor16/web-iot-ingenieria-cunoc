document.addEventListener('DOMContentLoaded', () => {
    const params = new URLSearchParams(window.location.search);
    const docId = params.get('id');

    if (docId) {
        loadDocumentation(docId);
    } else {
        document.getElementById('doc-title').innerText = "ERROR: NO ID SPECIFIED";
    }
});

async function loadDocumentation(id) {
    try {
        const response = await fetch('assets/data/docs.json');
        const docs = await response.json();
        
        const currentDoc = docs.find(d => d.id === id);

        if (currentDoc) {
            renderDoc(currentDoc);
        } else {
            document.getElementById('doc-title').innerText = "ERROR 404: MANUAL NOT FOUND";
            document.getElementById('doc-intro').innerText = "El documento solicitado no existe en la base de datos.";
        }

    } catch (error) {
        console.error("Error:", error);
    }
}

function renderDoc(doc) {
    const container = document.getElementById('steps-container');
    container.innerHTML = '';

    // --- BLOQUE MODIFICADO: INYECTOR DE VIDEO YOUTUBE ---
    if (doc.youtubeId) {
        const videoHTML = `
            <div class="video-container" style="margin-bottom: 40px; border: 1px solid var(--accent-orange);">
                <iframe width="100%" height="400" 
                    src="https://www.youtube.com/embed/${doc.youtubeId}" 
                    title="YouTube video player" frameborder="0" 
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                    allowfullscreen>
                </iframe>
            </div>
        `;
        container.innerHTML += videoHTML;
    }
    // ----------------------------------------------------

    document.getElementById('doc-title').innerText = doc.title;
    document.getElementById('doc-intro').innerText = doc.intro || "Tutorial en video.";

    const reqList = document.getElementById('req-list');
    reqList.innerHTML = '';
    if(doc.requirements) {
        doc.requirements.forEach(req => {
            reqList.innerHTML += `<li>${req}</li>`;
        });
    }

    if(doc.steps) {
        doc.steps.forEach(step => {
            const codeBlock = step.code ? `<pre><code>${step.code}</code></pre>` : '';
            const stepHTML = `
                <div class="step-block">
                    <h3 class="step-title">${step.stepTitle}</h3>
                    <p class="step-text">${step.content}</p>
                    ${codeBlock}
                </div>
            `;
            container.innerHTML += stepHTML;
        });
    }
}