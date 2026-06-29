// Módulo centralizado de conexión a la base de datos MySQL
const mysql = require('mysql2');
require('dotenv').config();

// Configuración de la conexión usando un pool de conexiones
const conexion = mysql.createPool({
  host:     process.env.DB_HOST     || 'localhost',
  user:     process.env.DB_USER     || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME     || 'alumnosDB',
  charset:  'utf8mb4',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Verificar conexión al iniciar ejecutando una consulta simple
conexion.query('SELECT 1', (error) => {
  if (error) {
    console.error('Error al conectar con la base de datos:', error.message);
    process.exit(1);
  }
  console.log('Conexión exitosa a la base de datos MySQL (Pool)');
});

// Exportar el pool de conexión para usarlo en las rutas
module.exports = conexion;
