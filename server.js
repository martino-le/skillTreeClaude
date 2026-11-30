// Skilltree-Server: liefert die Website aus und speichert alles in data/skilltree.db (SQLite).
// Ohne externe Pakete – benötigt Node.js ab Version 22.13 (eingebautes node:sqlite).
//
// Start:  node server.js
// Optional:  --port 3000   --data <Ordner>   (oder PORT=3000, TRAINER_PIN=… als Umgebungsvariablen)
// Beim ersten Start werden vorhandene JSON-Daten (data/profiles, accounts.json, …) übernommen.
"use strict";
const path = require("path");

const [major, minor] = process.versions.node.split(".").map(Number);
if (major < 22 || (major === 22 && minor < 13)) {
  console.error(`Node.js ${process.versions.node} ist zu alt – bitte Node.js 22.13 oder neuer installieren.`);
  process.exit(1);
}

const { createApp } = require("./server/app");

const arg = (name) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : undefined; };
const DATA = arg("--data") ? path.resolve(arg("--data")) : path.join(__dirname, "data");
const PORT = Number(arg("--port") || process.env.PORT) || 8080;
const HOST = process.env.HOST || "127.0.0.1";

const app = createApp({ dataDir: DATA });
app.server.listen(PORT, HOST, () => {
  console.log(`Skilltree läuft auf http://localhost:${PORT}`);
  console.log(`Datenbank: ${app.store.file}`);
  if (!app.store.users.trainerExists()) console.log("Noch kein Trainer-Konto: beim ersten Öffnen „Trainer-Konto einrichten“ wählen.");
});

const stop = () => app.close().then(() => process.exit(0));
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
