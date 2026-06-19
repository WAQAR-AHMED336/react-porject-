import { useState, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Toaster, toast } from 'react-hot-toast'
import { arrayMove } from '@dnd-kit/sortable'
import { v4 as uuidv4 } from 'uuid'
import TodoForm from './TodoForm'
import TodoList from './TodoList'
import FilterBar from './FilterBar'
import myPhoto from '../assets/waqar.jpeg'

// 👆 Yahan apni photo ka naam likho — assets folder mein daal do apni image
// Example: import myPhoto from '../assets/noman.jpg'
const MY_NAME = 'Waqar Ahmed'

const STORAGE_KEY = 'react-todos-v1'

// floating particles
const PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  left: `${Math.random() * 100}%`,
  delay: `${Math.random() * 12}s`,
  duration: `${8 + Math.random() * 10}s`,
  size: Math.random() > 0.5 ? 3 : 2,
  color: Math.random() > 0.5 ? 'var(--accent)' : 'var(--accent2)',
}))

function useDark() {
  const [dark, setDark] = useState(() => {
    const saved = localStorage.getItem('todo-theme')
    if (saved) return saved !== 'light'
    return true // default dark
  })
  useEffect(() => {
    if (dark) {
      document.documentElement.classList.remove('light')
    } else {
      document.documentElement.classList.add('light')
    }
    localStorage.setItem('todo-theme', dark ? 'dark' : 'light')
  }, [dark])
  return [dark, setDark]
}

export default function TodoApp() {
  const [todos, setTodos] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [] }
    catch { return [] }
  })
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [dark, setDark] = useDark()

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos))
  }, [todos])

  const addTodo = (text) => {
    setTodos(prev => [{ id: uuidv4(), text, completed: false, createdAt: Date.now() }, ...prev])
    toast.success('Likh diya yaar 💔', { icon: '📝' })
  }

  const toggleTodo = (id) => {
    setTodos(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t))
  }

  const deleteTodo = (id) => {
    const todo = todos.find(t => t.id === id)
    setTodos(prev => prev.filter(t => t.id !== id))
    toast(`"${todo?.text.slice(0, 28)}" — delete kar diya`, { icon: '🗑️' })
  }

  const editTodo = (id, text) => {
    setTodos(prev => prev.map(t => t.id === id ? { ...t, text } : t))
    toast.success('Update ho gaya bhai!', { icon: '✏️' })
  }

  const clearCompleted = () => {
    const count = todos.filter(t => t.completed).length
    if (!count) return
    setTodos(prev => prev.filter(t => !t.completed))
    toast(`${count} kaam nipta diya! 💪`, { icon: '🧹' })
  }

  const reorderTodos = (activeId, overId) => {
    setTodos(prev => {
      const from = prev.findIndex(t => t.id === activeId)
      const to = prev.findIndex(t => t.id === overId)
      return arrayMove(prev, from, to)
    })
  }

  const filtered = useMemo(() => {
    return todos
      .filter(t => {
        if (filter === 'active') return !t.completed
        if (filter === 'completed') return t.completed
        return true
      })
      .filter(t => t.text.toLowerCase().includes(search.toLowerCase()))
  }, [todos, filter, search])

  const counts = useMemo(() => ({
    all: todos.length,
    active: todos.filter(t => !t.completed).length,
    completed: todos.filter(t => t.completed).length,
  }), [todos])

  return (
    <div style={{ minHeight: '100vh', padding: '2rem 1rem', position: 'relative' }}>

      {/* Animated orbs */}
      <div className="bg-orbs">
        <div className="orb orb-1" />
        <div className="orb orb-2" />
        <div className="orb orb-3" />
      </div>

      {/* Floating particles */}
      <div className="particles">
        {PARTICLES.map(p => (
          <div
            key={p.id}
            className="particle"
            style={{
              left: p.left,
              bottom: '-10px',
              width: p.size,
              height: p.size,
              background: p.color,
              animationDelay: p.delay,
              animationDuration: p.duration,
            }}
          />
        ))}
      </div>

      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: 'rgba(30,0,50,0.95)',
            color: '#f0e6ff',
            border: '1px solid rgba(233,30,140,0.3)',
            borderRadius: 14,
            fontSize: '0.875rem',
            backdropFilter: 'blur(20px)',
            boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
          },
          duration: 2800,
        }}
      />

      <div style={{ maxWidth: 700, margin: '0 auto', position: 'relative', zIndex: 1 }}>

        {/* ── Header ── */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="flex items-center justify-between mb-8"
        >
          <div>
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15, duration: 0.4 }}
            >
              <h1 style={{
                fontSize: 'clamp(1.8rem, 4vw, 2.5rem)',
                fontWeight: 900,
                letterSpacing: '-0.04em',
                background: 'linear-gradient(135deg, #f0e6ff 0%, #e91e8c 50%, #9b27af 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                lineHeight: 1.1,
              }}>
                Dil Ka Dard 💔
              </h1>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: 4 }}>
                <span className="heartbeat">💜</span>{' '}
                {counts.active === 0
                  ? 'Sab nipta liya yaar!'
                  : `${counts.active} kaam baaki hai abhi`
                }
              </p>
            </motion.div>
          </div>

          {/* ── Permanent Profile ── */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}
          >
            {/* Glowing ring around photo */}
            <motion.div
              animate={{ boxShadow: [
                '0 0 18px #e91e8c, 0 0 40px #9b27af55',
                '0 0 28px #9b27af, 0 0 55px #e91e8c55',
                '0 0 18px #e91e8c, 0 0 40px #9b27af55',
              ]}}
              transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
              whileHover={{ scale: 1.08 }}
              style={{
                width: 58, height: 58, borderRadius: '50%', padding: 2.5,
                background: 'linear-gradient(135deg, #e91e8c, #9b27af, #5c35cc, #e91e8c)',
                backgroundSize: '300% 300%',
                position: 'relative',
              }}
            >
              <div style={{
                width: '100%', height: '100%', borderRadius: '50%',
                overflow: 'hidden',
                border: '2.5px solid var(--bg)',
              }}>
                <img
                  src={myPhoto}
                  alt={MY_NAME}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />
              </div>

              {/* Online dot */}
              <motion.div
                animate={{ scale: [1, 1.3, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                style={{
                  position: 'absolute', bottom: 2, right: 2,
                  width: 12, height: 12, borderRadius: '50%',
                  background: '#00e5a0',
                  border: '2px solid var(--bg)',
                  boxShadow: '0 0 8px #00e5a0',
                }}
              />
            </motion.div>

            {/* Name */}
            <span style={{
              fontSize: '0.72rem', fontWeight: 700,
              color: 'var(--text-muted)',
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
            }}>
              {MY_NAME}
            </span>
          </motion.div>
        </motion.div>

        {/* ── Add Form Card ── */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.45 }}
          className="card card-glow p-5 mb-4"
        >
          <TodoForm onAdd={addTodo} />
        </motion.div>

        {/* ── Search + Filter Card ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.4 }}
          className="card p-4 mb-4 flex flex-col gap-3"
        >
          {/* Search */}
          <div style={{ position: 'relative' }}>
            <svg style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }}
              width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input
              className="input"
              style={{ paddingLeft: '2.6rem' }}
              placeholder="🔍 Dhundo koi kaam..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            <AnimatePresence>
              {search && (
                <motion.button
                  initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.7 }}
                  onClick={() => setSearch('')}
                  className="btn-ghost"
                  style={{ position: 'absolute', right: '0.6rem', top: '50%', transform: 'translateY(-50%)' }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                </motion.button>
              )}
            </AnimatePresence>
          </div>

          {/* Filters row */}
          <div className="flex items-center justify-between flex-wrap gap-2">
            <FilterBar filter={filter} setFilter={setFilter} counts={counts} />
            <AnimatePresence>
              {counts.completed > 0 && (
                <motion.button
                  initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }}
                  onClick={clearCompleted}
                  style={{
                    fontSize: '0.8rem', color: 'var(--text-muted)', background: 'none',
                    border: '1px solid var(--border)', cursor: 'pointer',
                    padding: '0.3rem 0.75rem', borderRadius: 99, transition: 'all 0.2s',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.color = 'var(--danger)'; e.currentTarget.style.borderColor = 'var(--danger)' }}
                  onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.borderColor = 'var(--border)' }}
                >
                  🧹 Clear ({counts.completed})
                </motion.button>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        {/* ── Todo List ── */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <TodoList
            todos={filtered}
            onToggle={toggleTodo}
            onDelete={deleteTodo}
            onEdit={editTodo}
            onReorder={reorderTodos}
            filter={filter}
            search={search}
          />
        </motion.div>

        {/* ── Footer ── */}
        <AnimatePresence>
          {todos.length > 0 && (
            <motion.p
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              transition={{ delay: 0.5 }}
              style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.78rem', marginTop: '1.5rem' }}
            >
              ✨ Drag karke reorder kar • Checkbox se complete mark kar
            </motion.p>
          )}
        </AnimatePresence>

      </div>
    </div>
  )
}
