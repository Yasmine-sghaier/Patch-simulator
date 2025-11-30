const axios = require('axios');

function randomNormal(mean, spread) {
  return mean + (Math.random() - 0.5) * spread;
}

// Valeurs normales
function normalMeasure() {
  return {
    temperature: randomNormal(36.6, 0.3),
    humidity: randomNormal(55, 3),
    ph: randomNormal(6.8, 0.2)
  };
}

// Valeurs anormales pour déclencher alerte
function anomalyMeasure() {
  const measure = normalMeasure();
  const choose = Math.floor(Math.random() * 3); // 0: temp, 1: humidity, 2: ph
  switch(choose) {
    case 0: measure.temperature = 39.0; break; // température élevée
    case 1: measure.humidity = 85; break;     // humidité élevée
    case 2: measure.ph = 8.2; break;          // pH anormal
  }
  return measure;
}

let intervalMs = 10000; // toutes les 10s
const API_URL = process.env.BACKEND_URL || 'http://backend:3000/api';

async function send(data) {
  try {
    const res = await axios.post(`${API_URL}/data`, data);
    console.log(new Date().toISOString(), '-> envoyé', JSON.stringify(data), 'réponse:', res.data);
  } catch (err) {
    console.error('Erreur envoi:', err.message);
  }
}

setInterval(() => {
  // 90% normal, 10% anomalie
  const isAnomaly = Math.random() < 0.1;
  const data = isAnomaly ? anomalyMeasure() : normalMeasure();
  
  send({
    temperature: parseFloat(data.temperature.toFixed(2)),
    humidity: parseFloat(data.humidity.toFixed(2)),
    ph: parseFloat(data.ph.toFixed(2))
  });
}, intervalMs);

console.log('Simulateur démarré. Majorité mesures normales, anomalies occasionnelles pour test d’alerte.');
