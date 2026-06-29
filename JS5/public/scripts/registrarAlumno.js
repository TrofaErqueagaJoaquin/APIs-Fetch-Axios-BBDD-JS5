// Maneja el formulario de registro de alumnos y consume el API REST
document.addEventListener('DOMContentLoaded', () => {
  const formulario       = document.getElementById('formularioAlumno');
  const campoDni         = document.getElementById('dni');
  const campoNombre      = document.getElementById('nombre');
  const campoApellido    = document.getElementById('apellido');
  const campoEdad        = document.getElementById('edad');
  const botonEnviar      = document.getElementById('botonEnviar');
  const alertaResultado  = document.getElementById('alertaResultado');

  const todosCampos = [campoDni, campoNombre, campoApellido, campoEdad];

  // Mostrar un mensaje de resultado al usuario
  function mostrarAlerta(mensaje, tipo) {
    alertaResultado.className = `alerta-resultado alert alert-${tipo} mt-4`;
    alertaResultado.innerHTML = mensaje;
    alertaResultado.style.display = 'block';
    alertaResultado.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  // Ocultar la alerta
  function ocultarAlerta() {
    alertaResultado.style.display = 'none';
  }

  // Marcar campo como inválido con mensaje de error
  function marcarInvalido(campo, mensaje) {
    campo.classList.add('is-invalid');
    campo.classList.remove('is-valid');
    const feedbackDiv = campo.nextElementSibling;
    if (feedbackDiv && feedbackDiv.classList.contains('invalid-feedback')) {
      feedbackDiv.textContent = mensaje;
    }
  }

  // Marcar campo como válido
  function marcarValido(campo) {
    campo.classList.remove('is-invalid');
    campo.classList.add('is-valid');
  }

  // Limpiar validación de todos los campos
  function limpiarValidacion() {
    todosCampos.forEach((campo) => {
      campo.classList.remove('is-invalid', 'is-valid');
    });
  }

  // Validar el formulario; devuelve true si todo es correcto
  function validarFormulario() {
    let esValido = true;

    const dniValor      = campoDni.value.trim();
    const nombreValor   = campoNombre.value.trim();
    const apellidoValor = campoApellido.value.trim();
    const edadValor     = campoEdad.value.trim();

    // --- DNI ---
    if (!dniValor) {
      marcarInvalido(campoDni, 'El DNI es obligatorio.');
      esValido = false;
    } else if (!/^\d{8}$/.test(dniValor)) {
      marcarInvalido(campoDni, 'El DNI debe contener exactamente 8 dígitos numéricos.');
      esValido = false;
    } else {
      marcarValido(campoDni);
    }

    // --- Nombre ---
    if (!nombreValor) {
      marcarInvalido(campoNombre, 'El nombre es obligatorio.');
      esValido = false;
    } else if (nombreValor.length < 2) {
      marcarInvalido(campoNombre, 'El nombre debe tener al menos 2 caracteres.');
      esValido = false;
    } else if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s'-]+$/.test(nombreValor)) {
      marcarInvalido(campoNombre, 'El nombre solo puede contener letras y espacios.');
      esValido = false;
    } else {
      marcarValido(campoNombre);
    }

    // --- Apellido ---
    if (!apellidoValor) {
      marcarInvalido(campoApellido, 'El apellido es obligatorio.');
      esValido = false;
    } else if (apellidoValor.length < 2) {
      marcarInvalido(campoApellido, 'El apellido debe tener al menos 2 caracteres.');
      esValido = false;
    } else if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s'-]+$/.test(apellidoValor)) {
      marcarInvalido(campoApellido, 'El apellido solo puede contener letras y espacios.');
      esValido = false;
    } else {
      marcarValido(campoApellido);
    }

    // --- Edad ---
    if (!edadValor) {
      marcarInvalido(campoEdad, 'La edad es obligatoria.');
      esValido = false;
    } else if (isNaN(edadValor) || !Number.isInteger(Number(edadValor))) {
      marcarInvalido(campoEdad, 'La edad debe ser un número entero.');
      esValido = false;
    } else if (Number(edadValor) < 1 || Number(edadValor) > 120) {
      marcarInvalido(campoEdad, 'La edad debe estar entre 1 y 120 años.');
      esValido = false;
    } else {
      marcarValido(campoEdad);
    }

    return esValido;
  }

  // Enviar los datos del alumno al API REST
  async function registrarAlumno(datosAlumno) {
    botonEnviar.disabled = true;
    botonEnviar.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Registrando...';

    try {
      const respuesta = await fetch('/api/alumnos', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(datosAlumno)
      });

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(datos.error || 'Error al registrar el alumno');
      }

      // Registro exitoso
      mostrarAlerta(
        `<i class="bi bi-check-circle-fill me-2"></i>${datos.mensaje} <strong>(ID: ${datos.id})</strong>`,
        'success'
      );

      formulario.reset();
      limpiarValidacion();

    } catch (error) {
      mostrarAlerta(
        `<i class="bi bi-exclamation-triangle-fill me-2"></i>${error.message}`,
        'danger'
      );
    } finally {
      botonEnviar.disabled = false;
      botonEnviar.innerHTML = '<i class="bi bi-person-plus-fill me-2"></i>Registrar Alumno';
    }
  }

  // Escuchar el envío del formulario
  formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();
    ocultarAlerta();

    if (!validarFormulario()) return;

    const datosAlumno = {
      dni:      campoDni.value.trim(),
      nombre:   campoNombre.value.trim(),
      apellido: campoApellido.value.trim(),
      edad:     parseInt(campoEdad.value.trim(), 10)
    };

    registrarAlumno(datosAlumno);
  });

  // Limpiar validación al escribir en un campo
  todosCampos.forEach((campo) => {
    campo.addEventListener('input', () => {
      campo.classList.remove('is-invalid', 'is-valid');
    });
  });

  // Solo dígitos numéricos en el campo DNI
  campoDni.addEventListener('input', () => {
    campoDni.value = campoDni.value.replace(/\D/g, '').slice(0, 8);
  });

  // Solo letras en nombre y apellido
  [campoNombre, campoApellido].forEach(campo => {
    campo.addEventListener('input', () => {
      campo.value = campo.value.replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s'-]/g, '');
    });
  });

  // Solo enteros positivos en edad
  campoEdad.addEventListener('input', () => {
    campoEdad.value = campoEdad.value.replace(/[^0-9]/g, '');
  });
});
