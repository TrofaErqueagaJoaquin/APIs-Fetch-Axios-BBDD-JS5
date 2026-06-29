// Lógica para buscar, modificar y eliminar alumnos por DNI
document.addEventListener('DOMContentLoaded', () => {

  // ── Elementos del DOM ─────────────────────────────────────────────────────
  const formBuscar        = document.getElementById('formBuscar');
  const campoBuscarDni    = document.getElementById('buscarDni');
  const botonBuscar       = document.getElementById('botonBuscar');
  const seccionResultado  = document.getElementById('seccionResultado');
  const alertaBusqueda    = document.getElementById('alertaBusqueda');

  // Formulario de edición
  const formEditar        = document.getElementById('formEditar');
  const editId            = document.getElementById('editId');
  const editDni           = document.getElementById('editDni');
  const editNombre        = document.getElementById('editNombre');
  const editApellido      = document.getElementById('editApellido');
  const editEdad          = document.getElementById('editEdad');
  const botonGuardar      = document.getElementById('botonGuardar');
  const botonEliminar     = document.getElementById('botonEliminar');
  const alertaEdicion     = document.getElementById('alertaEdicion');

  const camposEdicion = [editDni, editNombre, editApellido, editEdad];

  // ── Si hay ?dni= en la URL, autocargar ───────────────────────────────────
  const params = new URLSearchParams(window.location.search);
  const dniParam = params.get('dni');
  if (dniParam) {
    campoBuscarDni.value = dniParam;
    buscarAlumno(dniParam);
  }

  // ── Helpers de UI ────────────────────────────────────────────────────────

  function mostrarAlertaBusqueda(mensaje, tipo) {
    alertaBusqueda.className = `alerta-resultado alert alert-${tipo} mt-3`;
    alertaBusqueda.innerHTML = mensaje;
    alertaBusqueda.style.display = 'block';
  }

  function ocultarAlertaBusqueda() {
    alertaBusqueda.style.display = 'none';
  }

  function mostrarAlertaEdicion(mensaje, tipo) {
    alertaEdicion.className = `alerta-resultado alert alert-${tipo} mt-3`;
    alertaEdicion.innerHTML = mensaje;
    alertaEdicion.style.display = 'block';
    alertaEdicion.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function ocultarAlertaEdicion() {
    alertaEdicion.style.display = 'none';
  }

  function marcarInvalido(campo, mensaje) {
    campo.classList.add('is-invalid');
    campo.classList.remove('is-valid');
    const fb = campo.nextElementSibling;
    if (fb && fb.classList.contains('invalid-feedback')) fb.textContent = mensaje;
  }

  function marcarValido(campo) {
    campo.classList.remove('is-invalid');
    campo.classList.add('is-valid');
  }

  function limpiarValidacionEdicion() {
    camposEdicion.forEach(c => c.classList.remove('is-invalid', 'is-valid'));
  }

  // ── Validación del formulario de edición ──────────────────────────────────

  function validarEdicion() {
    let esValido = true;

    const dniVal      = editDni.value.trim();
    const nombreVal   = editNombre.value.trim();
    const apellidoVal = editApellido.value.trim();
    const edadVal     = editEdad.value.trim();

    // DNI
    if (!dniVal) {
      marcarInvalido(editDni, 'El DNI es obligatorio.');
      esValido = false;
    } else if (!/^\d{8}$/.test(dniVal)) {
      marcarInvalido(editDni, 'El DNI debe contener exactamente 8 dígitos numéricos.');
      esValido = false;
    } else {
      marcarValido(editDni);
    }

    // Nombre
    if (!nombreVal) {
      marcarInvalido(editNombre, 'El nombre es obligatorio.');
      esValido = false;
    } else if (nombreVal.length < 2) {
      marcarInvalido(editNombre, 'El nombre debe tener al menos 2 caracteres.');
      esValido = false;
    } else if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s'-]+$/.test(nombreVal)) {
      marcarInvalido(editNombre, 'El nombre solo puede contener letras y espacios.');
      esValido = false;
    } else {
      marcarValido(editNombre);
    }

    // Apellido
    if (!apellidoVal) {
      marcarInvalido(editApellido, 'El apellido es obligatorio.');
      esValido = false;
    } else if (apellidoVal.length < 2) {
      marcarInvalido(editApellido, 'El apellido debe tener al menos 2 caracteres.');
      esValido = false;
    } else if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s'-]+$/.test(apellidoVal)) {
      marcarInvalido(editApellido, 'El apellido solo puede contener letras y espacios.');
      esValido = false;
    } else {
      marcarValido(editApellido);
    }

    // Edad
    if (!edadVal) {
      marcarInvalido(editEdad, 'La edad es obligatoria.');
      esValido = false;
    } else if (isNaN(edadVal) || !Number.isInteger(Number(edadVal))) {
      marcarInvalido(editEdad, 'La edad debe ser un número entero.');
      esValido = false;
    } else if (Number(edadVal) < 1 || Number(edadVal) > 120) {
      marcarInvalido(editEdad, 'La edad debe estar entre 1 y 120 años.');
      esValido = false;
    } else {
      marcarValido(editEdad);
    }

    return esValido;
  }

  // ── Buscar alumno por DNI ─────────────────────────────────────────────────

  async function buscarAlumno(dni) {
    ocultarAlertaBusqueda();
    seccionResultado.style.display = 'none';

    if (!dni || !/^\d{8}$/.test(dni.trim())) {
      mostrarAlertaBusqueda(
        '<i class="bi bi-exclamation-triangle-fill me-2"></i>Ingresá un DNI válido (8 dígitos numéricos).',
        'warning'
      );
      return;
    }

    botonBuscar.disabled = true;
    botonBuscar.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Buscando...';

    try {
      const respuesta = await fetch('/api/alumnos/buscar', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ dni: dni.trim() })
      });

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(datos.error || 'Error al buscar el alumno');
      }

      // Rellenar formulario de edición con los datos encontrados
      editId.value       = datos.id;
      editDni.value      = datos.dni;
      editNombre.value   = datos.nombre;
      editApellido.value = datos.apellido;
      editEdad.value     = datos.edad;
      limpiarValidacionEdicion();
      ocultarAlertaEdicion();

      // Mostrar sección de edición con animación
      seccionResultado.style.display = 'block';
      seccionResultado.scrollIntoView({ behavior: 'smooth', block: 'start' });

    } catch (error) {
      mostrarAlertaBusqueda(
        `<i class="bi bi-exclamation-triangle-fill me-2"></i>${error.message}`,
        'danger'
      );
    } finally {
      botonBuscar.disabled = false;
      botonBuscar.innerHTML = '<i class="bi bi-search me-2"></i>Buscar Alumno';
    }
  }

  // ── Guardar cambios (PUT) ─────────────────────────────────────────────────

  async function guardarCambios() {
    ocultarAlertaEdicion();

    if (!validarEdicion()) return;

    const id = editId.value;
    const datosActualizados = {
      dni:      editDni.value.trim(),
      nombre:   editNombre.value.trim(),
      apellido: editApellido.value.trim(),
      edad:     parseInt(editEdad.value.trim(), 10)
    };

    botonGuardar.disabled = true;
    botonGuardar.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Guardando...';

    try {
      const respuesta = await fetch(`/api/alumnos/${id}`, {
        method:  'PUT',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(datosActualizados)
      });

      const datos = await respuesta.json();

      if (!respuesta.ok) throw new Error(datos.error || 'Error al modificar el alumno');

      mostrarAlertaEdicion(
        `<i class="bi bi-check-circle-fill me-2"></i>${datos.mensaje}`,
        'success'
      );

    } catch (error) {
      mostrarAlertaEdicion(
        `<i class="bi bi-exclamation-triangle-fill me-2"></i>${error.message}`,
        'danger'
      );
    } finally {
      botonGuardar.disabled = false;
      botonGuardar.innerHTML = '<i class="bi bi-floppy-fill me-2"></i>Guardar Cambios';
    }
  }

  // ── Eliminar alumno (DELETE) ──────────────────────────────────────────────

  async function eliminarAlumno() {
    const id     = editId.value;
    const nombre = `${editNombre.value.trim()} ${editApellido.value.trim()}`;

    if (!confirm(`¿Estás seguro de que querés eliminar a ${nombre}?\nEsta acción no se puede deshacer.`)) return;

    botonEliminar.disabled = true;
    botonEliminar.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Eliminando...';

    try {
      const respuesta = await fetch(`/api/alumnos/${id}`, { method: 'DELETE' });
      const datos     = await respuesta.json();

      if (!respuesta.ok) throw new Error(datos.error || 'Error al eliminar el alumno');

      mostrarAlertaBusqueda(
        `<i class="bi bi-check-circle-fill me-2"></i>${datos.mensaje}`,
        'success'
      );

      // Ocultar el formulario de edición
      seccionResultado.style.display = 'none';
      campoBuscarDni.value = '';
      // Limpiar URL
      window.history.replaceState({}, '', '/gestionar-alumno');

    } catch (error) {
      mostrarAlertaEdicion(
        `<i class="bi bi-exclamation-triangle-fill me-2"></i>${error.message}`,
        'danger'
      );
    } finally {
      botonEliminar.disabled = false;
      botonEliminar.innerHTML = '<i class="bi bi-trash-fill me-2"></i>Eliminar Alumno';
    }
  }

  // ── Event listeners ───────────────────────────────────────────────────────

  formBuscar.addEventListener('submit', (e) => {
    e.preventDefault();
    buscarAlumno(campoBuscarDni.value);
  });

  formEditar.addEventListener('submit', (e) => {
    e.preventDefault();
    guardarCambios();
  });

  botonEliminar.addEventListener('click', eliminarAlumno);

  // Limpiar validación al escribir
  camposEdicion.forEach((campo) => {
    campo.addEventListener('input', () => {
      campo.classList.remove('is-invalid', 'is-valid');
    });
  });

  // Solo dígitos en campos DNI
  [campoBuscarDni, editDni].forEach(campo => {
    campo.addEventListener('input', () => {
      campo.value = campo.value.replace(/\D/g, '').slice(0, 8);
    });
  });

  // Solo letras en nombre y apellido
  [editNombre, editApellido].forEach(campo => {
    campo.addEventListener('input', () => {
      campo.value = campo.value.replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s'-]/g, '');
    });
  });

  // Solo enteros positivos en edad
  editEdad.addEventListener('input', () => {
    editEdad.value = editEdad.value.replace(/[^0-9]/g, '');
  });
});
