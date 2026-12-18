import { useEffect, useState } from 'react';
import './App.css';

const API = 'http://localhost:5000/api/tasks';

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchTasks = async () => {
    try {
      const response = await fetch(API);
      if (!response.ok) throw new Error('Could not load tasks');
      const data = await response.json();
      setTasks(data);
      setError('');
    } catch {
      setError('Unable to connect to server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const addTask = async (e) => {
    e.preventDefault();

    if (!title.trim()) {
      setError('Please enter a task.');
      return;
    }

    try {
      const response = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message);

      setTasks([data, ...tasks]);
      setTitle('');
      setError('');
    } catch (err) {
      setError(err.message || 'Unable to add task.');
    }
  };

  const toggleTask = async (task) => {
    try {
      const response = await fetch(`${API}/${task._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: !task.completed })
      });

      if (!response.ok) throw new Error('Update failed');

      const updated = await response.json();
      setTasks(tasks.map(t => t._id === updated._id ? updated : t));
    } catch {
      setError('Unable to update task.');
    }
  };

  const editTask = async (task) => {
    const newTitle = prompt('Edit task:', task.title);
    if (newTitle === null) return;

    if (!newTitle.trim()) {
      setError('Task title cannot be empty.');
      return;
    }

    try {
      const response = await fetch(`${API}/${task._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newTitle.trim() })
      });

      if (!response.ok) throw new Error('Edit failed');

      const updated = await response.json();
      setTasks(tasks.map(t => t._id === updated._id ? updated : t));
      setError('');
    } catch {
      setError('Unable to edit task.');
    }
  };

  const deleteTask = async (id) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;

    try {
      const response = await fetch(`${API}/${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) throw new Error('Delete failed');

      setTasks(tasks.filter(task => task._id !== id));
      setError('');
    } catch {
      setError('Unable to delete task.');
    }
  };

  return (
    <div className="app">
      <div className="task-container">
        <h1>Student Task Manager</h1>
        <p>Organize your tasks and stay productive!</p>

        <form onSubmit={addTask} className="task-form">
          <input
            type="text"
            placeholder="Enter your task..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <button type="submit">Add Task</button>
        </form>

        {error && <p className="error">{error}</p>}

        {loading ? (
          <p>Loading tasks...</p>
        ) : tasks.length === 0 ? (
          <p>No tasks yet. Add your first task!</p>
        ) : (
          <ul className="task-list">
            {tasks.map(task => (
              <li key={task._id} className={task.completed ? 'completed' : ''}>
                <label>
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => toggleTask(task)}
                  />
                  <span>{task.title}</span>
                </label>

                <div className="task-actions">
                  <button type="button" onClick={() => editTask(task)}>
                    Edit
                  </button>
                  <button type="button" onClick={() => deleteTask(task._id)}>
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default App;