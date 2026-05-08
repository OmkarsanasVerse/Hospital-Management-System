/**
 * MediCare Hospital Management System — Backend Server
 * Pure Node.js (no external dependencies) — JSON file-based persistence
 * Run: node server.js
 */

const http = require('http');
const fs   = require('fs');
const path = require('path');
const { URL } = require('url');

const PORT    = 3000;
const DB_PATH = path.join(__dirname, 'db.json');

// ─── DB helpers ─────────────────────────────────────────────────────────────
function readDB() {
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
}
function writeDB(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

// ─── HTTP helpers ────────────────────────────────────────────────────────────
function json(res, statusCode, data) {
  const body = JSON.stringify(data);
  res.writeHead(statusCode, {
    'Content-Type':  'application/json',
    'Access-Control-Allow-Origin':  '*',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      try { resolve(body ? JSON.parse(body) : {}); }
      catch(e) { reject(e); }
    });
    req.on('error', reject);
  });
}

// ─── ID generators ───────────────────────────────────────────────────────────
function nextId(db, entity, prefix) {
  db._counters[entity] = (db._counters[entity] || 0) + 1;
  const n = db._counters[entity];
  const pad = n < 1000 ? String(n) : String(n);
  return `${prefix}${pad}`;
}

// ─── ROUTES ──────────────────────────────────────────────────────────────────
const routes = {

  // ── PATIENTS ──
  'GET /api/patients': (req, res) => {
    const db = readDB();
    const urlObj = new URL(req.url, 'http://localhost');
    const q = Object.fromEntries(urlObj.searchParams);
    let list = db.patients;
    if (q.search) {
      const s = q.search.toLowerCase();
      list = list.filter(p =>
        p.name.toLowerCase().includes(s) ||
        p.pid.toLowerCase().includes(s)  ||
        p.doctor.toLowerCase().includes(s)
      );
    }
    if (q.status) list = list.filter(p => p.status === q.status);
    if (q.ward)   list = list.filter(p => p.ward === q.ward);
    json(res, 200, { total: list.length, data: list });
  },

  'POST /api/patients': async (req, res) => {
    const body = await readBody(req);
    const db   = readDB();
    const pid  = nextId(db, 'patients', 'P-');
    const today = new Date().toISOString().slice(0, 10);
    const record = {
      pid,
      name:      body.name      || '',
      age:       body.age       || '',
      gender:    body.gender    || 'Male',
      blood:     body.blood     || 'O+',
      address:   body.address   || '',
      contact:   body.contact   || '',
      emergency: body.emergency || '',
      doctor:    body.doctor    || '',
      ward:      body.ward      || '',
      condition: body.condition || '',
      status:    body.status    || 'Stable',
      date:      today,
    };
    db.patients.push(record);
    writeDB(db);
    json(res, 201, record);
  },

  'GET /api/patients/:id': (req, res, params) => {
    const db = readDB();
    const p  = db.patients.find(x => x.pid === params.id);
    if (!p) return json(res, 404, { error: 'Not found' });
    json(res, 200, p);
  },

  'PUT /api/patients/:id': async (req, res, params) => {
    const body = await readBody(req);
    const db   = readDB();
    const idx  = db.patients.findIndex(x => x.pid === params.id);
    if (idx === -1) return json(res, 404, { error: 'Not found' });
    db.patients[idx] = { ...db.patients[idx], ...body };
    writeDB(db);
    json(res, 200, db.patients[idx]);
  },

  'DELETE /api/patients/:id': (req, res, params) => {
    const db  = readDB();
    const idx = db.patients.findIndex(x => x.pid === params.id);
    if (idx === -1) return json(res, 404, { error: 'Not found' });
    db.patients.splice(idx, 1);
    writeDB(db);
    json(res, 200, { deleted: params.id });
  },

  // ── DOCTORS ──
  'GET /api/doctors': (req, res) => {
    const db = readDB();
    const urlObj = new URL(req.url, 'http://localhost');
    const q = Object.fromEntries(urlObj.searchParams);
    let list = db.doctors;
    if (q.search) {
      const s = q.search.toLowerCase();
      list = list.filter(d =>
        d.name.toLowerCase().includes(s) ||
        d.dept.toLowerCase().includes(s)
      );
    }
    if (q.status) list = list.filter(d => d.status === q.status);
    if (q.dept)   list = list.filter(d => d.dept === q.dept);
    json(res, 200, { total: list.length, data: list });
  },

  'POST /api/doctors': async (req, res) => {
    const body = await readBody(req);
    const db   = readDB();
    const did  = nextId(db, 'doctors', 'D-');
    const record = {
      did,
      name:   body.name   || '',
      dept:   body.dept   || '',
      qual:   body.qual   || '',
      exp:    body.exp    || '',
      contact:body.contact|| '',
      email:  body.email  || '',
      status: body.status || 'On Duty',
      joined: body.joined || new Date().toISOString().slice(0, 10),
      today:  0,
    };
    db.doctors.push(record);
    writeDB(db);
    json(res, 201, record);
  },

  'GET /api/doctors/:id': (req, res, params) => {
    const db = readDB();
    const d  = db.doctors.find(x => x.did === params.id);
    if (!d) return json(res, 404, { error: 'Not found' });
    json(res, 200, d);
  },

  'PUT /api/doctors/:id': async (req, res, params) => {
    const body = await readBody(req);
    const db   = readDB();
    const idx  = db.doctors.findIndex(x => x.did === params.id);
    if (idx === -1) return json(res, 404, { error: 'Not found' });
    db.doctors[idx] = { ...db.doctors[idx], ...body };
    writeDB(db);
    json(res, 200, db.doctors[idx]);
  },

  'DELETE /api/doctors/:id': (req, res, params) => {
    const db  = readDB();
    const idx = db.doctors.findIndex(x => x.did === params.id);
    if (idx === -1) return json(res, 404, { error: 'Not found' });
    db.doctors.splice(idx, 1);
    writeDB(db);
    json(res, 200, { deleted: params.id });
  },

  // ── APPOINTMENTS ──
  'GET /api/appointments': (req, res) => {
    const db = readDB();
    const urlObj = new URL(req.url, 'http://localhost');
    const q = Object.fromEntries(urlObj.searchParams);
    let list = db.appointments;
    if (q.search) {
      const s = q.search.toLowerCase();
      list = list.filter(a =>
        a.patient.toLowerCase().includes(s) ||
        a.doctor.toLowerCase().includes(s)
      );
    }
    if (q.status) list = list.filter(a => a.status === q.status);
    if (q.dept)   list = list.filter(a => a.dept === q.dept);
    json(res, 200, { total: list.length, data: list });
  },

  'POST /api/appointments': async (req, res) => {
    const body = await readBody(req);
    const db   = readDB();
    const aid  = nextId(db, 'appointments', 'A-');
    const record = {
      aid,
      patient:  body.patient  || '',
      doctor:   body.doctor   || '',
      dept:     body.dept     || '',
      datetime: body.datetime || '',
      type:     body.type     || 'OPD',
      notes:    body.notes    || '',
      status:   body.status   || 'Scheduled',
    };
    db.appointments.push(record);
    writeDB(db);
    json(res, 201, record);
  },

  'PUT /api/appointments/:id': async (req, res, params) => {
    const body = await readBody(req);
    const db   = readDB();
    const idx  = db.appointments.findIndex(x => x.aid === params.id);
    if (idx === -1) return json(res, 404, { error: 'Not found' });
    db.appointments[idx] = { ...db.appointments[idx], ...body };
    writeDB(db);
    json(res, 200, db.appointments[idx]);
  },

  'DELETE /api/appointments/:id': (req, res, params) => {
    const db  = readDB();
    const idx = db.appointments.findIndex(x => x.aid === params.id);
    if (idx === -1) return json(res, 404, { error: 'Not found' });
    db.appointments.splice(idx, 1);
    writeDB(db);
    json(res, 200, { deleted: params.id });
  },

  // ── MEDICINES ──
  'GET /api/medicines': (req, res) => {
    const db = readDB();
    const urlObj = new URL(req.url, 'http://localhost');
    const q = Object.fromEntries(urlObj.searchParams);
    let list = db.medicines;
    if (q.search) {
      const s = q.search.toLowerCase();
      list = list.filter(m =>
        m.name.toLowerCase().includes(s) ||
        m.cat.toLowerCase().includes(s)
      );
    }
    if (q.status) list = list.filter(m => m.status === q.status);
    if (q.cat)    list = list.filter(m => m.cat === q.cat);
    json(res, 200, { total: list.length, data: list });
  },

  'POST /api/medicines': async (req, res) => {
    const body = await readBody(req);
    const db   = readDB();
    const mid  = nextId(db, 'medicines', 'M-');
    const stock = parseInt(body.stock) || 0;
    const reorder = parseInt(body.reorder) || 50;
    let status = 'In Stock';
    if (stock <= reorder) status = 'Low Stock';
    const record = {
      mid,
      name:         body.name         || '',
      cat:          body.cat          || '',
      stock,
      price:        parseFloat(body.price) || 0,
      manufacturer: body.manufacturer || '',
      batch:        body.batch        || '',
      expiry:       body.expiry       || '',
      reorder,
      status,
    };
    db.medicines.push(record);
    writeDB(db);
    json(res, 201, record);
  },

  'PUT /api/medicines/:id': async (req, res, params) => {
    const body = await readBody(req);
    const db   = readDB();
    const idx  = db.medicines.findIndex(x => x.mid === params.id);
    if (idx === -1) return json(res, 404, { error: 'Not found' });
    const updated = { ...db.medicines[idx], ...body };
    // Recalculate status
    const stock   = parseInt(updated.stock)   || 0;
    const reorder = parseInt(updated.reorder) || 50;
    if (stock <= reorder) updated.status = 'Low Stock';
    else                  updated.status = 'In Stock';
    db.medicines[idx] = updated;
    writeDB(db);
    json(res, 200, db.medicines[idx]);
  },

  'DELETE /api/medicines/:id': (req, res, params) => {
    const db  = readDB();
    const idx = db.medicines.findIndex(x => x.mid === params.id);
    if (idx === -1) return json(res, 404, { error: 'Not found' });
    db.medicines.splice(idx, 1);
    writeDB(db);
    json(res, 200, { deleted: params.id });
  },

  // ── INVOICES ──
  'GET /api/invoices': (req, res) => {
    const db = readDB();
    const urlObj = new URL(req.url, 'http://localhost');
    const q = Object.fromEntries(urlObj.searchParams);
    let list = db.invoices;
    if (q.status) list = list.filter(i => i.status === q.status);
    json(res, 200, { total: list.length, data: list });
  },

  'POST /api/invoices': async (req, res) => {
    const body = await readBody(req);
    const db   = readDB();
    const inv  = nextId(db, 'invoices', 'INV-');
    const record = {
      inv,
      patient:  body.patient  || '',
      doctor:   body.doctor   || '',
      services: body.services || '',
      amount:   parseFloat(body.amount) || 0,
      status:   body.status   || 'Pending',
      date:     new Date().toISOString().slice(0, 10),
    };
    db.invoices.push(record);
    writeDB(db);
    json(res, 201, record);
  },

  'PUT /api/invoices/:inv': async (req, res, params) => {
    const body = await readBody(req);
    const db   = readDB();
    const idx  = db.invoices.findIndex(x => x.inv === params.inv);
    if (idx === -1) return json(res, 404, { error: 'Not found' });
    db.invoices[idx] = { ...db.invoices[idx], ...body };
    writeDB(db);
    json(res, 200, db.invoices[idx]);
  },

  // ── DASHBOARD STATS ──
  'GET /api/stats': (req, res) => {
    const db = readDB();
    const pts = db.patients;
    const apts = db.appointments;
    const today = new Date().toISOString().slice(0, 10);
    const stats = {
      totalPatients:    pts.length,
      criticalPatients: pts.filter(p => p.status === 'Critical').length,
      stablePatients:   pts.filter(p => p.status === 'Stable').length,
      totalDoctors:     db.doctors.length,
      onDutyDoctors:    db.doctors.filter(d => d.status === 'On Duty').length,
      todayAppointments:apts.filter(a => a.datetime && a.datetime.startsWith(today)).length,
      totalAppointments:apts.length,
      pendingBills:     db.invoices.filter(i => i.status === 'Pending').length,
      totalRevenue:     db.invoices.filter(i => i.status === 'Paid').reduce((s, i) => s + (i.amount || 0), 0),
      lowStockMeds:     db.medicines.filter(m => m.status === 'Low Stock' || m.status === 'Expiring Soon').length,
    };
    json(res, 200, stats);
  },
};

// ─── Route matcher (supports :param) ─────────────────────────────────────────
function matchRoute(method, pathname) {
  for (const key of Object.keys(routes)) {
    const [km, kp] = key.split(' ');
    if (km !== method) continue;
    const kparts = kp.split('/');
    const pparts = pathname.split('/');
    if (kparts.length !== pparts.length) continue;
    const params = {};
    const match  = kparts.every((k, i) => {
      if (k.startsWith(':')) { params[k.slice(1)] = pparts[i]; return true; }
      return k === pparts[i];
    });
    if (match) return { handler: routes[key], params };
  }
  return null;
}

// ─── Server ──────────────────────────────────────────────────────────────────
const server = http.createServer(async (req, res) => {
  const urlObj = new URL(req.url, 'http://localhost');
  const pathname = urlObj.pathname;
  const method   = req.method;

  // CORS preflight
  if (method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin':  '*',
      'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
    return res.end();
  }

  const match = matchRoute(method, pathname);
  if (!match) return json(res, 404, { error: 'Endpoint not found' });

  try {
    await match.handler(req, res, match.params);
  } catch (err) {
    console.error(err);
    json(res, 500, { error: 'Internal server error', detail: err.message });
  }
});

server.listen(PORT, () => {
  console.log(`\n✅  MediCare Backend running at http://localhost:${PORT}`);
  console.log('   Endpoints:');
  console.log('   GET/POST /api/patients');
  console.log('   GET/PUT/DELETE /api/patients/:id');
  console.log('   GET/POST /api/doctors');
  console.log('   GET/PUT/DELETE /api/doctors/:id');
  console.log('   GET/POST /api/appointments');
  console.log('   PUT/DELETE /api/appointments/:id');
  console.log('   GET/POST /api/medicines');
  console.log('   PUT/DELETE /api/medicines/:id');
  console.log('   GET/POST /api/invoices');
  console.log('   PUT /api/invoices/:inv');
  console.log('   GET /api/stats');
  console.log('\n   Data stored in: db.json\n');
});
