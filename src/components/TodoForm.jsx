import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

export default function TodoForm({ onAdd }) {
  const [text, setText] = useState('')
  const [focused, setFocused] = useState(false)

  const submit = (e) => {
    e.preventDefault()
    const trimmed = text.trim()
    if (!trimmed) return
    onAdd(trimmed)
    setText('')
  }

  return (
    <motion.form
      onSubmit={submit}
      className="flex gap-3"
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <div style={{ position: 'relative', flex: 1 }}>
        <input
          className="input"
          placeholder="💔 Bhai wo tujhe q chor ke gayi... likh dard yahan..."
          value={text}
          onChange={e => setText(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          maxLength={200}
          style={{
            paddingRight: text ? '2.5rem' : '1rem',
          }}
        />
        {/* character count */}
        <AnimatePresence>
          {focused && text.length > 0 && (
            <motion.span
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              style={{
                position: 'absolute', right: '0.8rem', top: '50%',
                transform: 'translateY(-50%)',
                fontSize: '0.7rem', color: text.length > 180 ? 'var(--danger)' : 'var(--text-muted)',
                pointerEvents: 'none',
              }}
            >
              {text.length}/200
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      <motion.button
        type="submit"
        className="btn-primary"
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96, rotate: -1 }}
        disabled={!text.trim()}
        style={{ opacity: text.trim() ? 1 : 0.5 }}
      >
        <motion.svg
          width="16" height="16" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
          animate={text.trim() ? { rotate: [0, 10, 0] } : {}}
          transition={{ duration: 0.4, repeat: Infinity, repeatDelay: 2 }}
        >
          <line x1="12" y1="5" x2="12" y2="19"/>
          <line x1="5" y1="12" x2="19" y2="12"/>
        </motion.svg>
        Add
      </motion.button>
    </motion.form>
  )
}
