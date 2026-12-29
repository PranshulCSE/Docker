
import { useEffect, useState } from 'react';

export default function App() {
  const [todos, setTodos] = useState([]);
  const [title, setTitle] = useState('');

  const load = async () => {
    const res = await fetch('/api/todos');
    setTodos(await res.json());
  };

  useEffect(() => {
    load();
  }, []);

  const add = async () => {
    if (!title.trim()) return;
    await fetch('/api/todos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title }),
    });
    setTitle('');
    load();
  };

  const remove = async (id) => {
    await fetch(`/api/todos/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <div style={{ maxWidth: 400, margin: '40px auto', fontFamily: 'sans-serif' }}>
      <h2>Docker Todo App</h2>
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Naya todo"
      />
      <button onClick={add}>Add</button>
      <ul>
        {todos.map((t) => (
          <li key={t._id}>
            {t.title} <button onClick={() => remove(t._id)}>x</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
