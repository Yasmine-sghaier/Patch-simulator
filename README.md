Patch connecté - Simulation complète
====================================

Contenu:
- backend/    (Node.js API)
- simulator/  (Node.js script that simulates ESP32 + sensors)
- frontend/   (React dashboard)
- esp32_wokwi_sketch.ino  (Arduino sketch you can drop into Wokwi)
- docker-compose.yml      (start mysql + backend + simulator in one command)

Quick start with Docker Compose:
1) From this folder run:
   docker compose up --build
   (This will start MySQL, the backend (port 3000) and the simulator that posts to the backend.)
2) The frontend can be started separately:
   cd frontend
   npm install
   npm start
   (The CRA dev server runs on port 3001 by default in package.json.)

Notes:
- migrations.sql is included (backend/migrations.sql). If the DB is empty, you can apply it with a MySQL client.
- The Arduino sketch is for Wokwi: change serverUrl if necessary (Wokwi runs in sandboxed environment).
