-- ============================================================
-- Script de creación de la base de datos y tabla de alumnos
-- Proyecto: Sistema de Gestión de Alumnos
-- ============================================================

-- Crear la base de datos si no existe
CREATE DATABASE IF NOT EXISTS alumnosDB
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

-- Seleccionar la base de datos
USE alumnosDB;

-- Crear la tabla de alumnos si no existe
CREATE TABLE IF NOT EXISTS alumnos (
  id       INT AUTO_INCREMENT PRIMARY KEY,
  dni      CHAR(8)      NOT NULL UNIQUE,
  nombre   VARCHAR(100) NOT NULL,
  apellido VARCHAR(100) NOT NULL,
  edad     INT          NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
