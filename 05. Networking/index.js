const express = require('express');
const mongoose = require('mongoose');

const app = express();
const PORT = 3000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/demo';

const User = mongoose.model('User', new mongoose.Schema({ name: String }));

app.get('/', (req, res) => res.send('API chal rahi hai'));

app.get('/add/:name', async (req, res) => {
  const user = await User.create({ name: req.params.name });
  res.json(user);
});

app.get('/users', async (req, res) => {
  res.json(await User.find());
});

mongoose
  .connect(MONGO_URI, { serverSelectionTimeoutMS: 5000 })
  .then(() => {
    console.log('MongoDB connected:', MONGO_URI);
    app.listen(PORT, () => console.log(`Server port ${PORT} par chal raha hai`));
  })
  .catch((err) => {
    console.error('MongoDB connect nahi hua:', err.message);
    process.exit(1);
  });