// Cierra el menú hamburguesa al hacer clic en un enlace (modo móvil)
document.addEventListener('DOMContentLoaded', () => {
  const colapsoNavbar = document.getElementById('navbarPrincipal');

  if (!colapsoNavbar) return;

  const enlacesNav = colapsoNavbar.querySelectorAll('.nav-link');

  enlacesNav.forEach((enlace) => {
    enlace.addEventListener('click', () => {
      // Solo cerrar si el menú está abierto (modo móvil)
      if (colapsoNavbar.classList.contains('show')) {
        const botonToggle = document.querySelector('.navbar-toggler');
        if (botonToggle) botonToggle.click();
      }
    });
  });
});
