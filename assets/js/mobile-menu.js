document.addEventListener('DOMContentLoaded', () => {
    initMobileMenu();
});

function initMobileMenu() {
    const header = document.querySelector('header');
    if (!header) return;

    // 1. Crear botón de menú (Hamburger styled as System Toggle)
    const toggleBtn = document.createElement('button');
    toggleBtn.className = 'mobile-nav-toggle tech-font';
    toggleBtn.innerHTML = '[ MENU_ ]';
    toggleBtn.setAttribute('aria-label', 'Toggle Navigation');

    // Insertar botón en el header
    header.appendChild(toggleBtn);

    // 2. Crear Overlay del Menú
    const overlay = document.createElement('div');
    overlay.className = 'mobile-menu-overlay';

    // 3. Contenido del Menú
    const menuContent = document.createElement('div');
    menuContent.className = 'mobile-menu-content';

    // Copiar enlaces de la navegación original
    const originalNav = document.querySelector('nav');
    if (originalNav) {
        const links = originalNav.querySelectorAll('a');

        links.forEach(link => {
            const mobileLink = link.cloneNode(true);
            mobileLink.style.margin = "0"; // Reset margin
            mobileLink.className = 'mobile-link tech-font';

            // Cerrar menú al hacer clic
            mobileLink.addEventListener('click', () => {
                closeMenu();
            });

            menuContent.appendChild(mobileLink);
        });
    }

    // Botón de cerrar
    const closeBtn = document.createElement('button');
    closeBtn.className = 'mobile-menu-close tech-font';
    closeBtn.innerHTML = 'CLOSE [X]';
    closeBtn.addEventListener('click', closeMenu);

    menuContent.appendChild(closeBtn);
    overlay.appendChild(menuContent);
    document.body.appendChild(overlay);

    // Funciones de control
    function openMenu() {
        overlay.classList.add('active');
        document.body.style.overflow = 'hidden'; // Prevenir scroll
    }

    function closeMenu() {
        overlay.classList.remove('active');
        document.body.style.overflow = '';
    }

    toggleBtn.addEventListener('click', openMenu);
}
