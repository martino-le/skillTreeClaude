// Hilfen für die Tests: Server mit leerem Datenordner starten, Anfragen mit Cookie-Speicher.
"use strict";
const fs = require("fs");
const os = require("os");
const path = require("path");
const { createApp } = require("../server/app");

function tempDir(prefix = "skilltree-test-") {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

async function startServer({ dataDir = tempDir(), trainerPin } = {}) {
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
