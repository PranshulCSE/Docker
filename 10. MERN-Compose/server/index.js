const express = require('express');
const mongoose = require('mongoose');

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI;

const Todo = mongoose.model(
  'Todo',
  new mongoose.Schema({
    title: String,
    done: { type: Boolean, default: false },
  })
);

app.get('/api', (req, res) => res.send('Todo API chal rahi hai'));

app.get('/api/todos', async (req, res) => {
  res.json(await Todo.find());
});

app.post('/api/todos', async (req, res) => {
  const todo = await Todo.create({ title: req.body.title });
  res.status(201).json(todo);
});

app.delete('/api/todos/:id', async (req, res) => {
  await Todo.findByIdAndDelete(req.params.id);
  res.json({ deleted: true });
});

mongoose
  .connect(MONGO_URI, { serverSelectionTimeoutMS: 5000 })
  .then(() => {
    console.log('MongoDB connected:', MONGO_URI);
    app.listen(PORT, () => console.log(`API port ${PORT} par chal rahi hai`));
  })
  .catch((err) => {
    console.error('MongoDB connect nahi hua:', err.message);
    process.exit(1);
  });