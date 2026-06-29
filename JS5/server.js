// Servidor principal — Sistema de Gestión de Alumnos
const express = require('express');
const path    = require('path');
require('dotenv').config();

// Importar módulo de conexión a la base de datos
require('./modules/db');

// Importar rutas del API
const alumnosRoutes = require('./routes/alumnosRoutes');

const app    = express();
const PUERTO = process.env.PORT || 3000;

// Middleware para parsear JSON y formularios
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir archivos estáticos desde /public
app.use(express.static(path.join(__dirname, 'public')));

// Rutas para las páginas HTML
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'pages', 'index.html'));
});

app.get('/registrar-alumno', (req, res) => {
  res.sendFile(path.join(__dirname, 'pages', 'registrar-alumno.html'));
});

app.get('/listar-alumnos', (req, res) => {
  res.sendFile(path.join(__dirname, 'pages', 'listar-alumnos.html'));
});

app.get('/gestionar-alumno', (req, res) => {
  res.sendFile(path.join(__dirname, 'pages', 'gestionar-alumno.html'));
});

// Montar las rutas del API REST
app.use('/api/alumnos', alumnosRoutes);

// Middleware de manejo de errores globales
app.use((err, req, res, next) => {
  console.error('Error en el servidor:', err.message);
  res.status(500).json({ error: 'Error interno del servidor' });
});

// Iniciar el servidor
app.listen(PUERTO, () => {
  console.log(`Servidor corriendo en http://localhost:${PUERTO}`);
});
