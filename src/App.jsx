import React from "react";
import { useState, useEffect, useRef } from 'react';

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2,7);

export default function App() {
  const [todos, setTodos] = useState(() => {
    try { return JSON.parse(localStorage.getItem('todos') || '[]'); } catch { return []; }
  });
  const [text, setText] = useState('');
  const [filter, setFilter] = useState('all');
  const editInputRef = useRef(null);

  useEffect(() => {
    localStorage.setItem('todos', JSON.stringify(todos));
  }, [todos]);

  function addTodo(e) {
    if (e) e.preventDefault();
    const t = text.trim();
    if (!t) return;
    setTodos(prev => [{ id: uid(), text: t, done: false, createdAt: Date.now() }, ...prev]);
    setText('');
  }

  function toggle(id) {
    setTodos(prev => prev.map(todo => todo.id === id ? { ...todo, done: !todo.done } : todo));
  }

  function remove(id) {
    setTodos(prev => prev.filter(todo => todo.id !== id));
  }

  function startEdit(id) {
    setTodos(prev => prev.map(t => t.id === id ? { ...t, editing: true } : { ...t, editing: false }));
    setTimeout(()=> { if (editInputRef.current) editInputRef.current.focus(); }, 0);
  }

  function saveEdit(id, newText) {
    const t = newText.trim();
    if (!t) { remove(id); return; }
    setTodos(prev => prev.map(todo => todo.id === id ? { ...todo, text: t, editing: false } : todo));
  }

  function cancelEdit(id) {
    setTodos(prev => prev.map(todo => todo.id === id ? { ...todo, editing: false } : todo));
  }

  function clearCompleted() {
    setTodos(prev => prev.filter(t => !t.done));
  }

  const remaining = todos.filter(t => !t.done).length;
  const filtered = todos.filter(t =>
    filter === 'all' ? true : filter === 'active' ? !t.done : t.done
  );

  return (
    <div className="min-h-screen flex items-start justify-center p-6 bg-gradient-to-b from-slate-50 to-white">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-lg p-6">
        <h1 className="text-2xl font-bold mb-4">To‑Do List</h1>

        <form onSubmit={addTodo} className="flex gap-2 mb-4">
          <input
            className="flex-1 p-3 rounded border border-gray-200 focus:outline-none focus:ring"
            placeholder="Añade una tarea y presiona Enter"
            value={text}
            onChange={(e)=>setText(e.target.value)}
          />
          <button className="px-4 py-2 bg-blue-600 text-white rounded">Añadir</button>
        </form>

        <div className="mb-3 flex items-center justify-between">
          <div className="flex gap-2 text-sm text-gray-600">
            <button onClick={()=>setFilter('all')} className={`px-2 py-1 rounded ${filter==='all'?'bg-gray-100':'hover:bg-gray-50'}`}>Todas</button>
            <button onClick={()=>setFilter('active')} className={`px-2 py-1 rounded ${filter==='active'?'bg-gray-100':''}`}>Activas</button>
            <button onClick={()=>setFilter('completed')} className={`px-2 py-1 rounded ${filter==='completed'?'bg-gray-100':''}`}>Completadas</button>
          </div>
          <div className="text-sm text-gray-500">pendientes: {remaining}</div>
        </div>

        <ul className="space-y-2">
          {filtered.length === 0 && <li className="text-sm text-gray-500">No hay tareas</li>}
          {filtered.map(todo => (
            <li key={todo.id} className="flex items-center gap-3 p-3 border rounded">
              <input type="checkbox" checked={todo.done} onChange={()=>toggle(todo.id)} className="w-4 h-4"/>
              {todo.editing ? (
                <input
                  ref={editInputRef}
                  defaultValue={todo.text}
                  onKeyDown={(e)=> {
                    if (e.key==='Enter') saveEdit(todo.id, e.target.value);
                    if (e.key==='Escape') cancelEdit(todo.id);
                  }}
                  onBlur={(e)=> saveEdit(todo.id, e.target.value)}
                  className="flex-1 p-2 border rounded"
                />
              ) : (
                <div className="flex-1 flex items-center justify-between">
                  <span className={`break-words ${todo.done ? 'line-through text-gray-400' : ''}`}>{todo.text}</span>
                  <div className="flex gap-2 ml-4">
                    <button onClick={()=>startEdit(todo.id)} className="text-sm px-2 py-1 rounded hover:bg-gray-50">Editar</button>
                    <button onClick={()=>remove(todo.id)} className="text-sm px-2 py-1 rounded text-red-600 hover:bg-red-50">Borrar</button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>

        <div className="mt-4 flex items-center justify-between">
          <button onClick={clearCompleted} className="text-sm text-red-600 hover:underline">Limpiar completadas</button>
          <div className="text-sm text-gray-500">tareas en total: {todos.length} </div>
        </div>
      </div>
    </div>
  );
}
