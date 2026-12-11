// Hilfen für die Tests: Server mit leerem Datenordner starten, Anfragen mit Cookie-Speicher.
"use strict";
const fs = require("fs");
const os = require("os");
const path = require("path");
const { createApp } = require("../server/app");

function tempDir(prefix = "skilltree-test-") {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

// SKILLTREE_SERVER=dotnet: dieselben Tests gegen den ASP.NET-Core-Server (SkillTree/) laufen lassen.
// Vorher bauen:  dotnet build SkillTree
const DOTNET = process.env.SKILLTREE_SERVER === "dotnet";
const ROOT = path.join(__dirname, "..");

async function startDotnet({ dataDir, trainerPin }) {
  const { spawn } = require("child_process");
  const dll = path.join(ROOT, "SkillTree", "bin", "Debug", "net10.0", "SkillTree.dll");
  if (!fs.existsSync(dll)) throw new Error(`${dll} fehlt – bitte zuerst „dotnet build SkillTree“ ausführen`);
  const env = { ...process.env, TRAINER_PIN: trainerPin || "" };
  const proc = spawn("dotnet", [dll, "--port", "0", "--data", dataDir, "--root", ROOT, "--backup-hours", "0"], { env, stdio: ["ignore", "pipe", "pipe"] });
  let out = "";
  const port = await new Promise((resolve, reject) => {
    const onData = (c) => {
      out += c;
      const m = out.match(/läuft auf http:\/\/localhost:(\d+)/);
      if (m) resolve(Number(m[1]));
    };
    proc.stdout.on("data", onData);
    proc.stderr.on("data", (c) => { out += c; });
    proc.on("exit", (code) => reject(new Error(`.NET-Server beendet (${code}): ${out}`)));
  });
  // Zweiter Zugriff auf dieselbe Datenbank für Tests, die direkt in die Datenbank schauen
  const store = require("../server/db").open(dataDir, { log: () => {} });
  const exited = new Promise((resolve) => proc.on("exit", resolve));
  return {
    store, port,
    close: async () => { store.close(); proc.kill(); await exited; }
  };
}

async function startServer({ dataDir = tempDir(), trainerPin } = {}) {
  if (DOTNET) {
    const app = await startDotnet({ dataDir, trainerPin });
    const base = `http://127.0.0.1:${app.port}`;
    return {
      app, base, dataDir,
      client: () => client(base),
      async stop() {
        await app.close();
        fs.rmSync(dataDir, { recursive: true, force: true });
      }
    };
  }
  const app = createApp({ dataDir, log: () => {}, trainerPinEnv: trainerPin, backupEveryMs: 0 });
  await new Promise((resolve) => app.server.listen(0, "127.0.0.1", resolve));
  const base = `http://127.0.0.1:${app.server.address().port}`;
  return {
    app, base, dataDir,
    client: () => client(base),
    async stop() {
      await app.close();
      fs.rmSync(dataDir, { recursive: true, force: true });
    }
  };
}

// Kleiner HTTP-Client, der das Sitzungs-Cookie behält
function client(base) {
  let cookie = "";
  async function call(method, url, body) {
    const r = await fetch(base + url, {
      method,
      headers: { ...(body !== undefined ? { "Content-Type": "application/json" } : {}), ...(cookie ? { Cookie: cookie } : {}) },
      body: body !== undefined ? JSON.stringify(body) : undefined
    });
    const set = r.headers.get("set-cookie");
    if (set) cookie = set.split(";")[0].endsWith("=") ? "" : set.split(";")[0];
    const text = await r.text();
    let data = text;
    try { data = JSON.parse(text); } catch { /* kein JSON */ }
    return { status: r.status, data };
  }
  return {
    get: (u) => call("GET", u),
    post: (u, b = {}) => call("POST", u, b),
    put: (u, b = {}) => call("PUT", u, b),
    patch: (u, b = {}) => call("PATCH", u, b),
    del: (u) => call("DELETE", u),
    get cookie() { return cookie; },
    set cookie(v) { cookie = v; }
  };
}

// Standard-Szenario: ein Trainer und ein Lehrling
async function withUsers(opts = {}) {
  const srv = await startServer(opts);
  const trainer = srv.client();
  const r1 = await trainer.post("/api/setup-trainer", { name: "Ausbilderin", password: "trainer-pw", pin: opts.trainerPin });
  if (r1.status !== 201) throw new Error("setup-trainer: " + JSON.stringify(r1.data));
  const lehrling = srv.client();
  const r2 = await lehrling.post("/api/register", { name: "Lea Lehrling", password: "lehrling-pw" });
  if (r2.status !== 201) throw new Error("register: " + JSON.stringify(r2.data));
  return { ...srv, trainer, lehrling, trainerId: r1.data.user.id, lehrlingId: r2.data.user.id };
}

module.exports = { tempDir, startServer, client, withUsers };
