import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

export default function TodoItem({ todo, onToggle, onDelete, onEdit }) {
  const [isEditing, setIsEditing] = useState(false)
  const [editText, setEditText] = useState(todo.text)

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: todo.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
    zIndex: isDragging ? 999 : 'auto',
  }

  const saveEdit = () => {
    const trimmed = editText.trim()
    if (trimmed && trimmed !== todo.text) onEdit(todo.id, trimmed)
    setIsEditing(false)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') saveEdit()
    if (e.key === 'Escape') { setEditText(todo.text); setIsEditing(false) }
  }

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      layout
      initial={{ opacity: 0, x: -20, scale: 0.97 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 40, scale: 0.93, filter: 'blur(4px)' }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      whileHover={{ scale: isDragging ? 1 : 1.005 }}
      className="card todo-item flex items-center gap-3 px-4 py-3.5 group"
      style={{
        ...style,
        background: todo.completed
          ? 'rgba(0,229,160,0.04)'
          : 'var(--surface)',
        borderColor: todo.completed
          ? 'rgba(0,229,160,0.2)'
          : 'var(--border)',
      }}
    >
      {/* Drag handle */}
      <motion.button
        {...attributes}
        {...listeners}
        whileHover={{ scale: 1.2 }}
        className="btn-ghost cursor-grab active:cursor-grabbing shrink-0 opacity-0 group-hover:opacity-100"
        style={{ touchAction: 'none', transition: 'opacity 0.2s' }}
        aria-label="Drag to reorder"
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
          <circle cx="9" cy="5" r="1.5"/><circle cx="15" cy="5" r="1.5"/>
          <circle cx="9" cy="12" r="1.5"/><circle cx="15" cy="12" r="1.5"/>
          <circle cx="9" cy="19" r="1.5"/><circle cx="15" cy="19" r="1.5"/>
        </svg>
      </motion.button>

      {/* Checkbox */}
      <motion.button
        onClick={() => onToggle(todo.id)}
        whileTap={{ scale: 0.8 }}
        className="shrink-0"
        aria-label={todo.completed ? 'Mark incomplete' : 'Mark complete'}
        style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
      >
        <motion.div
          animate={{
            background: todo.completed
              ? 'linear-gradient(135deg, #00c896, #00e5a0)'
              : 'transparent',
            borderColor: todo.completed ? '#00e5a0' : 'var(--border)',
            boxShadow: todo.completed ? '0 0 12px rgba(0,229,160,0.4)' : 'none',
          }}
          transition={{ duration: 0.2 }}
          style={{
            width: 23, height: 23, borderRadius: 7,
            border: '2px solid',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          <AnimatePresence>
            {todo.completed && (
              <motion.svg
                initial={{ scale: 0, rotate: -30 }}
                animate={{ scale: 1, rotate: 0 }}
                exit={{ scale: 0, rotate: 30 }}
                transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                width="12" height="12" viewBox="0 0 24 24" fill="none"
                stroke="#fff" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"
              >
                <polyline points="20 6 9 17 4 12"/>
              </motion.svg>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.button>

      {/* Text */}
      <div className="flex-1 min-w-0">
        {isEditing ? (
          <motion.input
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            autoFocus
            className="input py-1 px-2"
            style={{ fontSize: '0.92rem' }}
            value={editText}
            onChange={e => setEditText(e.target.value)}
            onBlur={saveEdit}
            onKeyDown={handleKeyDown}
            maxLength={200}
          />
        ) : (
          <motion.span
            layout
            style={{
              fontSize: '0.95rem',
              color: todo.completed ? 'var(--text-muted)' : 'var(--text)',
              textDecoration: todo.completed ? 'line-through' : 'none',
              opacity: todo.completed ? 0.6 : 1,
              wordBreak: 'break-word',
              display: 'block',
              transition: 'all 0.25s',
            }}
          >
            {todo.text}
          </motion.span>
        )}
        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: 2, opacity: 0.7 }}>
          {new Date(todo.createdAt).toLocaleDateString('en-PK', {
            month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
          })}
        </div>
      </div>

      {/* Actions */}
      <motion.div
        className="flex items-center gap-1 shrink-0"
        initial={{ opacity: 0 }}
        whileHover={{ opacity: 1 }}
        style={{ opacity: 0 }}
      >
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {!isEditing && (
            <motion.button
              whileHover={{ scale: 1.15 }} whileTap={{ scale: 0.9 }}
              onClick={() => { setEditText(todo.text); setIsEditing(true) }}
              className="btn-ghost" aria-label="Edit"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
              </svg>
            </motion.button>
          )}
          <motion.button
            whileHover={{ scale: 1.15 }} whileTap={{ scale: 0.9 }}
            onClick={() => onDelete(todo.id)}
            className="btn-ghost" aria-label="Delete"
            onMouseEnter={e => e.currentTarget.style.color = 'var(--danger)'}
            onMouseLeave={e => e.currentTarget.style.color = ''}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="3 6 5 6 21 6"/>
              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
              <path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/>
            </svg>
          </motion.button>
        </div>
      </motion.div>

    </motion.div>
  )
}
