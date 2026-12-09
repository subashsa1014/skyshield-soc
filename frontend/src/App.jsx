import React, { useEffect, useState } from 'react';

const STORAGE_KEY = 'nano-todos-v1';

function loadTodos() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

function App() {
  const [todos, setTodos] = useState(loadTodos);
  const [text, setText] = useState('');
  const [filter, setFilter] = useState('all');
  const [editingId, setEditingId] = useState(null);
  const [editingText, setEditingText] = useState('');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }, [todos]);

  const addTodo = (event) => {
    event.preventDefault();
    const title = text.trim();
    if (!title) return;
    setTodos((current) => [
      {
        id: globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`,
        title,
        completed: false,
        createdAt: Date.now(),
      },
      ...current,
    ]);
    setText('');
  };

  const toggleTodo = (id) => {
    setTodos((current) =>
      current.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo,
      ),
    );
  };

  const deleteTodo = (id) => {
    setTodos((current) => current.filter((todo) => todo.id !== id));
  };

  const beginEdit = (todo) => {
    setEditingId(todo.id);
    setEditingText(todo.title);
  };

  const saveEdit = (id) => {
    const title = editingText.trim();
    if (title) {
      setTodos((current) =>
        current.map((todo) => (todo.id === id ? { ...todo, title } : todo)),
      );
    }
    setEditingId(null);
    setEditingText('');
  };

  const visibleTodos = todos.filter((todo) => {
    if (filter === 'active') return !todo.completed;
    if (filter === 'completed') return todo.completed;
    return true;
  });

  const activeCount = todos.filter((todo) => !todo.completed).length;
  const completedCount = todos.length - activeCount;

  return (
    <main className="todo-app">
      <section className="todo-shell" aria-label="Todo application">
        <header className="todo-header">
          <div>
            <p className="eyebrow">My workspace</p>
            <h1>Today</h1>
          </div>
          <div className="task-count" aria-label={`${activeCount} tasks remaining`}>
            <strong>{activeCount}</strong>
            <span>left</span>
          </div>
        </header>

        <form className="add-task" onSubmit={addTodo}>
          <input
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="Add a task..."
            aria-label="New task"
            maxLength={160}
          />
          <button type="submit" aria-label="Add task">+</button>
        </form>

        <div className="filters" role="group" aria-label="Filter tasks">
          {['all', 'active', 'completed'].map((value) => (
            <button
              key={value}
              type="button"
              className={filter === value ? 'active' : ''}
              onClick={() => setFilter(value)}
            >
              {value[0].toUpperCase() + value.slice(1)}
            </button>
          ))}
        </div>

        <div className="task-list">
          {visibleTodos.length === 0 ? (
            <div className="empty-state">
              <span>{filter === 'completed' ? '✓' : '○'}</span>
              <p>{filter === 'completed' ? 'No completed tasks yet' : 'Nothing here'}</p>
            </div>
          ) : (
            visibleTodos.map((todo) => (
              <article className={`task-row ${todo.completed ? 'completed' : ''}`} key={todo.id}>
                <button
                  type="button"
                  className="check-button"
                  onClick={() => toggleTodo(todo.id)}
                  aria-label={todo.completed ? 'Mark as active' : 'Mark as completed'}
                  aria-pressed={todo.completed}
                >
                  {todo.completed ? '✓' : ''}
                </button>

                {editingId === todo.id ? (
                  <input
                    className="edit-input"
                    value={editingText}
                    onChange={(event) => setEditingText(event.target.value)}
                    onBlur={() => saveEdit(todo.id)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') saveEdit(todo.id);
                      if (event.key === 'Escape') {
                        setEditingId(null);
                        setEditingText('');
                      }
                    }}
                    autoFocus
                    maxLength={160}
                    aria-label="Edit task"
                  />
                ) : (
                  <button type="button" className="task-title" onClick={() => beginEdit(todo)}>
                    {todo.title}
                  </button>
                )}

                <button
                  type="button"
                  className="delete-button"
                  onClick={() => deleteTodo(todo.id)}
                  aria-label={`Delete ${todo.title}`}
                >
                  ×
                </button>
              </article>
            ))
          )}
        </div>

        {todos.length > 0 && (
          <footer className="todo-footer">
            <span>{activeCount} {activeCount === 1 ? 'task' : 'tasks'} remaining</span>
            {completedCount > 0 && (
              <button
                type="button"
                onClick={() => setTodos((current) => current.filter((todo) => !todo.completed))}
              >
                Clear completed
              </button>
            )}
          </footer>
        )}
      </section>
    </main>
  );
}

export default App;
