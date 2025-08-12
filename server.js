const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
require('dotenv').config(); // Cargar variables del archivo .env

const app = express();
app.use(cors());
app.use(express.json());

// Conexión a PostgreSQL en Neon
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false
  }
});

// Verificar conexión
(async () => {
  try {
    await pool.connect();
    console.log('Conectado a PostgreSQL en Neon');
  } catch (err) {
    console.error('Error de conexión a PostgreSQL:', err.message);
    process.exit(1);
  }
})();

// Ruta de prueba
app.get('/', (req, res) => {
  res.send('API IMC funcionando');
});

// Insertar un registro de IMC
app.post('/imc', async (req, res) => {
  try {
    const { cc, nombre, apellido, edad, genero, peso, altura } = req.body;

    if (!cc || !nombre || !apellido || !edad || !genero || !peso || !altura) {
      return res.status(400).json({ error: 'Faltan datos obligatorios' });
    }

    const result = await pool.query(
      `INSERT INTO registros_imc (cc, nombre, apellido, edad, genero, peso, altura)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [cc, nombre, apellido, edad, genero, peso, altura]
    );

    res.status(201).json({ mensaje: 'Registro insertado', data: result.rows[0] });
  } catch (err) {
    console.error('Error al insertar registro:', err.message);
    res.status(500).json({ error: 'Error insertando registro' });
  }
});

// Listar registros
app.get('/imc', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM registros_imc ORDER BY fecha DESC'
    );
    res.json(result.rows);
  } catch (err) {
    console.error('Error al obtener registros:', err.message);
    res.status(500).json({ error: 'Error obteniendo registros' });
  }
});

// Iniciar servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});