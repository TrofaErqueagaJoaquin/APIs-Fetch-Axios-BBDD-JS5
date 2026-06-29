// Rutas del API REST para la gestión de alumnos
const express  = require('express');
const router   = express.Router();
const conexion = require('../modules/db');

// ── Helpers de validación ─────────────────────────────────────────────────────

function validarCampos({ dni, nombre, apellido, edad }) {
  const errores = [];

  // DNI: exactamente 8 dígitos numéricos
  if (!dni) {
    errores.push('El DNI es obligatorio.');
  } else if (!/^\d{8}$/.test(String(dni).trim())) {
    errores.push('El DNI debe contener exactamente 8 dígitos numéricos.');
  }

  // Nombre: solo letras y espacios, mínimo 2 caracteres
  if (!nombre) {
    errores.push('El nombre es obligatorio.');
  } else if (nombre.trim().length < 2) {
    errores.push('El nombre debe tener al menos 2 caracteres.');
  } else if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s'-]+$/.test(nombre.trim())) {
    errores.push('El nombre solo puede contener letras y espacios.');
  }

  // Apellido: solo letras y espacios, mínimo 2 caracteres
  if (!apellido) {
    errores.push('El apellido es obligatorio.');
  } else if (apellido.trim().length < 2) {
    errores.push('El apellido debe tener al menos 2 caracteres.');
  } else if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s'-]+$/.test(apellido.trim())) {
    errores.push('El apellido solo puede contener letras y espacios.');
  }

  // Edad: entero entre 1 y 120
  const edadNum = parseInt(edad, 10);
  if (edad === undefined || edad === null || edad === '') {
    errores.push('La edad es obligatoria.');
  } else if (isNaN(edadNum) || !Number.isInteger(Number(edad))) {
    errores.push('La edad debe ser un número entero.');
  } else if (edadNum < 1 || edadNum > 120) {
    errores.push('La edad debe estar entre 1 y 120 años.');
  }

  return errores;
}

// ── POST /api/alumnos/listar — Obtener todos los alumnos ──────────────────────
// Se usa POST según requerimiento del profesor
router.post('/listar', (req, res) => {
  const consulta = 'SELECT * FROM alumnos ORDER BY id DESC';

  conexion.query(consulta, (error, resultados) => {
    if (error) {
      console.error('Error al obtener alumnos:', error.message);
      return res.status(500).json({ error: 'No se pudieron obtener los alumnos' });
    }
    res.json(resultados);
  });
});

// ── POST /api/alumnos/buscar — Buscar alumno por DNI ─────────────────────────
router.post('/buscar', (req, res) => {
  const { dni } = req.body;

  if (!dni || !/^\d{8}$/.test(String(dni).trim())) {
    return res.status(400).json({ error: 'El DNI debe contener exactamente 8 dígitos numéricos.' });
  }

  const consulta = 'SELECT * FROM alumnos WHERE dni = ?';

  conexion.query(consulta, [String(dni).trim()], (error, resultados) => {
    if (error) {
      console.error('Error al buscar alumno:', error.message);
      return res.status(500).json({ error: 'Error al buscar el alumno' });
    }
    if (resultados.length === 0) {
      return res.status(404).json({ error: 'No se encontró ningún alumno con ese DNI.' });
    }
    res.json(resultados[0]);
  });
});

// ── POST /api/alumnos — Registrar un nuevo alumno ─────────────────────────────
router.post('/', (req, res) => {
  const { dni, nombre, apellido, edad } = req.body;

  const errores = validarCampos({ dni, nombre, apellido, edad });
  if (errores.length > 0) {
    return res.status(400).json({ error: errores.join(' ') });
  }

  const consulta = 'INSERT INTO alumnos (dni, nombre, apellido, edad) VALUES (?, ?, ?, ?)';
  const params   = [
    String(dni).trim(),
    nombre.trim(),
    apellido.trim(),
    parseInt(edad, 10)
  ];

  conexion.query(consulta, params, (error, resultado) => {
    if (error) {
      console.error('Error al registrar alumno:', error.message);
      // DNI duplicado
      if (error.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ error: 'Ya existe un alumno con ese DNI.' });
      }
      return res.status(500).json({ error: 'Error al registrar el alumno en la base de datos' });
    }

    res.status(201).json({
      mensaje: 'Alumno registrado correctamente',
      id:      resultado.insertId
    });
  });
});

// ── PUT /api/alumnos/:id — Modificar un alumno ───────────────────────────────
router.put('/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id) || id <= 0) {
    return res.status(400).json({ error: 'ID de alumno inválido.' });
  }

  const { dni, nombre, apellido, edad } = req.body;

  const errores = validarCampos({ dni, nombre, apellido, edad });
  if (errores.length > 0) {
    return res.status(400).json({ error: errores.join(' ') });
  }

  const consulta = `
    UPDATE alumnos
    SET dni = ?, nombre = ?, apellido = ?, edad = ?
    WHERE id = ?
  `;
  const params = [
    String(dni).trim(),
    nombre.trim(),
    apellido.trim(),
    parseInt(edad, 10),
    id
  ];

  conexion.query(consulta, params, (error, resultado) => {
    if (error) {
      console.error('Error al modificar alumno:', error.message);
      if (error.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ error: 'Ya existe otro alumno con ese DNI.' });
      }
      return res.status(500).json({ error: 'Error al modificar el alumno' });
    }
    if (resultado.affectedRows === 0) {
      return res.status(404).json({ error: 'No se encontró el alumno con ese ID.' });
    }
    res.json({ mensaje: 'Alumno modificado correctamente' });
  });
});

// ── DELETE /api/alumnos/:id — Eliminar un alumno ─────────────────────────────
router.delete('/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id) || id <= 0) {
    return res.status(400).json({ error: 'ID de alumno inválido.' });
  }

  const consulta = 'DELETE FROM alumnos WHERE id = ?';

  conexion.query(consulta, [id], (error, resultado) => {
    if (error) {
      console.error('Error al eliminar alumno:', error.message);
      return res.status(500).json({ error: 'Error al eliminar el alumno' });
    }
    if (resultado.affectedRows === 0) {
      return res.status(404).json({ error: 'No se encontró el alumno con ese ID.' });
    }
    res.json({ mensaje: 'Alumno eliminado correctamente' });
  });
});

module.exports = router;
