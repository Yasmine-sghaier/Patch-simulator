const express = require('express');
const router = express.Router();
const db = require('./db');

// Règles médicales simples (exemples)
function checkAlert(temperature, humidity, ph) {
  const alerts = [];
  if (temperature > 38.0) alerts.push({type: 'temperature', message: "Température élevée (>38°C) — risque d'infection."});
  if (ph < 5.0 || ph > 8.0) alerts.push({type: 'ph', message: 'pH anormal — vérifier inflammation/infection.'});
  if (humidity > 80) alerts.push({type: 'humidity', message: 'Humidité élevée — risque macération.'});
  return alerts;
}

router.post('/api/data', async (req, res) => {
  try {
    const { temperature, humidity, ph } = req.body;
    const [result] = await db.execute(
      'INSERT INTO mesures (temperature, humidity, ph) VALUES (?, ?, ?)',
      [temperature, humidity, ph]
    );
    const mesureId = result.insertId;

    const alerts = checkAlert(temperature, humidity, ph);
    for (const a of alerts) {
      await db.execute('INSERT INTO alerts (mesure_id, type, message) VALUES (?, ?, ?)', [mesureId, a.type, a.message]);
    }

    res.json({ status: 'ok', mesureId, alerts });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

router.get('/api/last', async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT * FROM mesures ORDER BY created_at DESC LIMIT 1');
    res.json(rows[0] || null);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

router.get('/api/history', async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT * FROM mesures ORDER BY created_at DESC LIMIT 500');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

router.get('/api/alerts', async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT a.*, m.temperature, m.humidity, m.ph, m.created_at as mesure_time FROM alerts a JOIN mesures m ON a.mesure_id = m.id ORDER BY a.created_at DESC');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

module.exports = router;
