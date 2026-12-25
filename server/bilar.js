const express = require('express');
const Database = require('better-sqlite3');

// Vi stänger anslutningen även om en SQL-fråga misslyckas.
function medDatabas(fil, arbete) {
  const db = new Database(fil);
  try {
    return arbete(db);
  } finally {
    db.close();
  }
}

function giltigtId(id) {
  return Number.isSafeInteger(id) && id > 0;
}

function validera(bil) {
  if (typeof bil?.modell !== 'string' || !bil.modell.trim() || bil.modell.trim().length > 60) {
    return 'Ange en modell med 1–60 tecken.';
  }
  if (!Number.isInteger(bil.arsmodell) || bil.arsmodell < 1886 || bil.arsmodell > new Date().getFullYear() + 1) {
    return 'Ange ett giltigt modellår från 1886 till nästa år.';
  }
  if (typeof bil.farg !== 'string' || !/^#[0-9a-f]{6}$/i.test(bil.farg)) {
    return 'Välj en färg i färgväljaren.';
  }
  return null;
}

function bilApi(fil) {
  const router = express.Router();
  medDatabas(fil, db => db.exec(`
    CREATE TABLE IF NOT EXISTS bilar (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      modell TEXT NOT NULL,
      arsmodell INTEGER NOT NULL,
      farg TEXT NOT NULL
    )
  `));

  router.get('/', (req, res) => {
    const bilar = medDatabas(fil, db => db.prepare('SELECT * FROM bilar ORDER BY id DESC').all());
    res.json(bilar);
  });

  // Vi låter databasen skapa ett unikt id för varje ny bil.
  router.post('/', (req, res) => {
    const fel = validera(req.body);
    if (fel) return res.status(400).json({ meddelande: fel });

    const { modell, arsmodell, farg } = req.body;
    const bil = medDatabas(fil, db => db.prepare(
      'INSERT INTO bilar (modell, arsmodell, farg) VALUES (?, ?, ?) RETURNING *'
    ).get(modell.trim(), arsmodell, farg));
    res.status(201).json(bil);
  });

  // Vi använder bilens id för att ändra rätt rad i tabellen.
  router.put('/', (req, res) => {
    const fel = validera(req.body);
    if (fel || !giltigtId(req.body.id)) {
      return res.status(400).json({ meddelande: fel || 'Ogiltigt bil-id.' });
    }
    const { id, modell, arsmodell, farg } = req.body;
    const bil = medDatabas(fil, db => db.prepare(
      'UPDATE bilar SET modell = ?, arsmodell = ?, farg = ? WHERE id = ? RETURNING *'
    ).get(modell.trim(), arsmodell, farg, id));

    if (!bil) return res.status(404).json({ meddelande: 'Bilen finns inte längre.' });
    res.json(bil);
  });

  // Vi läser id från adressen när vi tar bort en bil.
  router.delete('/:id', (req, res) => {
    const id = Number(req.params.id);
    if (!giltigtId(id)) return res.status(400).json({ meddelande: 'Ogiltigt bil-id.' });

    const resultat = medDatabas(fil, db => db.prepare('DELETE FROM bilar WHERE id = ?').run(id));
    if (!resultat.changes) return res.status(404).json({ meddelande: 'Bilen finns inte längre.' });
    res.status(204).end();
  });

  return router;
}

module.exports = bilApi;
