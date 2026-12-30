const express = require('express');
const app = express();

app.get('/', (req, res) => res.send('Optimize demo chal raha hai'));

app.listen(3000, () => console.log('Server port 3000 par chal raha hai'));