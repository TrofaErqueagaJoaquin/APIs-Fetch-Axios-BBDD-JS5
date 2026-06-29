// Toggle de tema claro / oscuro con persistencia en localStorage
(function () {
  const CLAVE_TEMA = 'tema-alumnos';
  const html       = document.documentElement;

  // Aplicar el tema guardado antes de que se pinte la página (evita flash)
  const temaGuardado = localStorage.getItem(CLAVE_TEMA) ||
    (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

  html.setAttribute('data-theme', temaGuardado);

  // Una vez que el DOM esté listo, configurar el botón
  document.addEventListener('DOMContentLoaded', () => {
    const boton = document.getElementById('botonTema');
    if (!boton) return;

    actualizarBoton(boton, html.getAttribute('data-theme'));

    boton.addEventListener('click', () => {
      const temaActual = html.getAttribute('data-theme');
      const nuevoTema  = temaActual === 'dark' ? 'light' : 'dark';

      html.setAttribute('data-theme', nuevoTema);
      localStorage.setItem(CLAVE_TEMA, nuevoTema);
      actualizarBoton(boton, nuevoTema);
    });
  });

  function actualizarBoton(boton, tema) {
    const icono = boton.querySelector('.icono-tema');
    if (!icono) return;

    if (tema === 'dark') {
      icono.className    = 'icono-tema bi bi-sun-fill';
      boton.title        = 'Cambiar a modo claro';
      boton.setAttribute('aria-label', 'Activar modo claro');
    } else {
      icono.className    = 'icono-tema bi bi-moon-stars-fill';
      boton.title        = 'Cambiar a modo oscuro';
      boton.setAttribute('aria-label', 'Activar modo oscuro');
    }
  }
})();
