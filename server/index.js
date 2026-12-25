const express = require('express');
const path = require('node:path');
const bilApi = require('./bilar');

function skapaApp(databasfil = path.join(__dirname, 'bilar.db')) {
  const app = express();
  app.use(express.json({ limit: '16kb' }));
  app.use('/bilar', bilApi(databasfil));

  // Vi hämtar stilmallen från Bootstrap utan att dela hela mappen node_modules.
  app.get('/bootstrap.min.css', (req, res) => {
    res.sendFile(require.resolve('bootstrap/dist/css/bootstrap.min.css'));
  });
  app.use(express.static(path.join(__dirname, '..', 'client')));

  app.use((fel, req, res, next) => {
    if (fel.type === 'entity.parse.failed') {
      return res.status(400).json({ meddelande: 'Ogiltig JSON.' });
    }
    if (fel.status === 413) {
      return res.status(413).json({ meddelande: 'För mycket data.' });
    }
    console.error(fel.message);
    res.status(500).json({ meddelande: 'Serverfel. Försök igen.' });
  });

  return app;
}

if (require.main === module) {
  const port = Number(process.env.PORT || 3000);
  skapaApp().listen(port, '127.0.0.1', () => {
    console.log(`Öppna http://127.0.0.1:${port} i webbläsaren. Stoppa med Ctrl+C.`);
  });
}

module.exports = skapaApp;
