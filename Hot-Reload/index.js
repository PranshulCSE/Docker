
const express = require('express');
const app = express();

app.get('/', (req, res) => {
  res.send('Version 2.0: Hello Docker');
});

app.listen(3000, () => {
  console.log('Server port 3000 par chal raha hai');
});
