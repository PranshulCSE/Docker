const express = require('express');
const app = express();

const PORT = process.env.PORT || 3000;
const APP_NAME = process.env.APP_NAME || 'default-app';
const SECRET = process.env.SECRET_KEY || 'koi-secret-nahi';

app.get('/', (req, res) => {
  res.json({
    app: APP_NAME,
    port: PORT,
    secretMilaKya: SECRET !== 'koi-secret-nahi',
  });
});

app.listen(PORT, () => console.log(`${APP_NAME} port ${PORT} par chal raha hai`));