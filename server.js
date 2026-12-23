const express = require('express');
const path = require('path');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

app.use((req, res, next) => {
  if (/^\/(server\.js|package(-lock)?\.json|node_modules(\/|$)|\.)/i.test(req.path)) {
    return res.status(404).end();
  }
  next();
});

app.use(express.static(__dirname));

app.use((req, res, next) => {
  if (req.method !== 'GET' || path.extname(req.path)) {
    return next();
  }
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`Wedding invitation server listening on http://${HOST}:${PORT}`);
});
