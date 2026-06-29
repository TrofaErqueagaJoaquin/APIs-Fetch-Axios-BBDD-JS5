// Consume el API REST y muestra dinámicamente la lista de alumnos
document.addEventListener('DOMContentLoaded', () => {
  const contenedorTabla  = document.getElementById('contenedorTabla');
  const contadorAlumnos  = document.getElementById('contadorAlumnos');
  const botonRecargar    = document.getElementById('botonRecargar');

  // Prevenir XSS al insertar texto de la API en el DOM
  function escaparHTML(texto) {
    const div = document.createElement('div');
    div.textContent = texto;
    return div.innerHTML;
  }

  // Construir la fila de un alumno en la tabla
  function construirFila(alumno) {
    const fila = document.createElement('tr');
    fila.innerHTML = `
      <td><span class="badge-id">#${alumno.id}</span></td>
      <td><span class="badge-dni">${escaparHTML(alumno.dni)}</span></td>
      <td>${escaparHTML(alumno.nombre)}</td>
      <td>${escaparHTML(alumno.apellido)}</td>
      <td>${alumno.edad} años</td>
      <td>
        <div class="acciones-fila">
          <a href="/gestionar-alumno?dni=${encodeURIComponent(alumno.dni)}"
             class="btn-accion btn-accion-editar"
             title="Modificar alumno">
            <i class="bi bi-pencil-fill"></i>
          </a>
          <button class="btn-accion btn-accion-eliminar"
                  data-id="${alumno.id}"
                  data-nombre="${escaparHTML(alumno.nombre)} ${escaparHTML(alumno.apellido)}"
                  title="Eliminar alumno">
            <i class="bi bi-trash-fill"></i>
          </button>
        </div>
      </td>
    `;

    // Listener de eliminar
    fila.querySelector('.btn-accion-eliminar').addEventListener('click', (e) => {
      const boton  = e.currentTarget;
      const id     = boton.dataset.id;
      const nombre = boton.dataset.nombre;
      confirmarEliminar(id, nombre, fila);
    });

    return fila;
  }

  // Pedir confirmación y eliminar alumno
  async function confirmarEliminar(id, nombre, fila) {
    if (!confirm(`¿Estás seguro de que querés eliminar a ${nombre}?\nEsta acción no se puede deshacer.`)) return;

    try {
      const respuesta = await fetch(`/api/alumnos/${id}`, { method: 'DELETE' });
      const datos     = await respuesta.json();

      if (!respuesta.ok) throw new Error(datos.error || 'Error al eliminar el alumno');

      // Animación de salida y remoción de la fila
      fila.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
      fila.style.opacity    = '0';
      fila.style.transform  = 'translateX(-20px)';
      setTimeout(() => {
        fila.remove();
        // Actualizar contador
        const filas = document.querySelectorAll('#cuerpoTabla tr');
        if (contadorAlumnos) contadorAlumnos.textContent = filas.length;
        if (filas.length === 0) mostrarVacio();
      }, 300);

    } catch (error) {
      alert(`Error: ${error.message}`);
    }
  }

  // Mostrar estado de carga
  function mostrarCargando() {
    contenedorTabla.innerHTML = `
      <div class="estado-cargando">
        <div class="spinner-border" role="status">
          <span class="visually-hidden">Cargando...</span>
        </div>
        <p class="mt-3 text-muted">Obteniendo lista de alumnos...</p>
      </div>
    `;
  }

  // Mostrar mensaje cuando no hay alumnos
  function mostrarVacio() {
    contenedorTabla.innerHTML = `
      <div class="estado-vacio">
        <i class="bi bi-people"></i>
        <h5>No hay alumnos registrados</h5>
        <p class="text-muted">Aún no se ha registrado ningún alumno en el sistema.</p>
        <a href="/registrar-alumno" class="btn btn-primary mt-2">
          <i class="bi bi-person-plus-fill me-2"></i>Registrar primer alumno
        </a>
      </div>
    `;
  }

  // Mostrar mensaje de error
  function mostrarError(mensaje) {
    contenedorTabla.innerHTML = `
      <div class="estado-error">
        <i class="bi bi-wifi-off"></i>
        <h5>Error al cargar los alumnos</h5>
        <p class="text-muted">${mensaje}</p>
        <button class="btn btn-outline-primary mt-2" id="botonReintentar">
          <i class="bi bi-arrow-clockwise me-2"></i>Reintentar
        </button>
      </div>
    `;
    document.getElementById('botonReintentar')?.addEventListener('click', cargarAlumnos);
  }

  // Mostrar la tabla con los datos de los alumnos
  function mostrarTabla(listaAlumnos) {
    contenedorTabla.innerHTML = `
      <div class="tabla-contenedor">
        <table class="table table-hover" id="tablaAlumnos">
          <thead>
            <tr>
              <th scope="col">ID</th>
              <th scope="col">DNI</th>
              <th scope="col">Nombre</th>
              <th scope="col">Apellido</th>
              <th scope="col">Edad</th>
              <th scope="col">Acciones</th>
            </tr>
          </thead>
          <tbody id="cuerpoTabla"></tbody>
        </table>
      </div>
    `;

    const cuerpo = document.getElementById('cuerpoTabla');
    listaAlumnos.forEach((alumno) => {
      cuerpo.appendChild(construirFila(alumno));
    });
  }

  // Obtener alumnos desde el API REST (POST según requerimiento)
  async function cargarAlumnos() {
    mostrarCargando();

    if (contadorAlumnos) contadorAlumnos.textContent = '—';
    if (botonRecargar)   botonRecargar.disabled = true;

    try {
      const respuesta = await fetch('/api/alumnos/listar', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({})
      });

      if (!respuesta.ok) {
        const datos = await respuesta.json();
        throw new Error(datos.error || 'No se pudieron obtener los alumnos');
      }

      const listaAlumnos = await respuesta.json();

      if (listaAlumnos.length === 0) {
        mostrarVacio();
        if (contadorAlumnos) contadorAlumnos.textContent = '0';
      } else {
        mostrarTabla(listaAlumnos);
        if (contadorAlumnos) contadorAlumnos.textContent = listaAlumnos.length;
      }

    } catch (error) {
      mostrarError(error.message);
      if (contadorAlumnos) contadorAlumnos.textContent = 'Error';
    } finally {
      if (botonRecargar) botonRecargar.disabled = false;
    }
  }

  // Botón de recarga manual
  botonRecargar?.addEventListener('click', cargarAlumnos);

  // Cargar al iniciar la página
  cargarAlumnos();
});
