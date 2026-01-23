document.addEventListener('DOMContentLoaded', () => {
    // 1. Obtener el ID de la URL (ej: ?id=T01)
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
        
        // Buscar el tutorial que coincida con el ID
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
    // Título e Intro
    document.getElementById('doc-title').innerText = doc.title;
    document.getElementById('doc-intro').innerText = doc.intro;

    // Lista de Requisitos (Sidebar)
    const reqList = document.getElementById('req-list');
    reqList.innerHTML = '';
    doc.requirements.forEach(req => {
        reqList.innerHTML += `<li>${req}</li>`;
    });

    // Pasos (Main Content)
    const container = document.getElementById('steps-container');
    container.innerHTML = '';

    doc.steps.forEach(step => {
        // Verificar si hay código para mostrar
        const codeBlock = step.code ? `<pre><code>${step.code}</code></pre>` : '';
        
        // Verificar si hay imagen (opcional)
        // const imgBlock = step.image ? `<img src="${step.image}" style="max-width:100%; border:1px solid #333; margin-top:10px;">` : '';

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