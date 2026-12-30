const express = require('express');
const app = express();

app.get('/', (req, res) => {
  res.send(`Mode: ${process.env.APP_ENV || 'unknown'}`);
});

app.get('/crash', () => process.exit(1));

app.listen(3000, () => console.log('Server port 3000 par chal raha hai'));
