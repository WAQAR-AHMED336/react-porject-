import { AnimatePresence, motion } from 'framer-motion'
import {
  DndContext, closestCenter, PointerSensor, TouchSensor,
  useSensor, useSensors, DragOverlay
} from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
// Inline restrictToVerticalAxis — replaces broken @dnd-kit/modifiers package
const restrictToVerticalAxis = ({ transform }) => ({
  ...transform,
  x: 0,
})
import { useState } from 'react'
import TodoItem from './TodoItem'

function EmptyState({ filter, search }) {
  const messages = {
    search: { icon: '🔍', title: 'No results found', sub: `No tasks match "${search}"` },
    completed: { icon: '🎯', title: 'No completed tasks', sub: 'Complete some tasks to see them here' },
    active: { icon: '✅', title: 'All done!', sub: "You've completed all your tasks" },
    all: { icon: '✨', title: 'Start fresh', sub: 'Add your first task above to get started' },
  }
  const msg = search ? messages.search : messages[filter]
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="card flex flex-col items-center justify-center py-16 gap-3 text-center"
    >
      <div style={{ fontSize: '3rem' }}>{msg.icon}</div>
      <div style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--text)' }}>{msg.title}</div>
      <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>{msg.sub}</div>
    </motion.div>
  )
}

export default function TodoList({ todos, onToggle, onDelete, onEdit, onReorder, filter, search }) {
  const [activeId, setActiveId] = useState(null)
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 5 } })
  )

  if (todos.length === 0) return <EmptyState filter={filter} search={search} />

  const handleDragEnd = ({ active, over }) => {
    setActiveId(null)
    if (active.id !== over?.id) onReorder(active.id, over.id)
  }

  const activeItem = todos.find(t => t.id === activeId)

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      modifiers={[restrictToVerticalAxis]}
      onDragStart={({ active }) => setActiveId(active.id)}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setActiveId(null)}
    >
      <SortableContext items={todos.map(t => t.id)} strategy={verticalListSortingStrategy}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          <AnimatePresence mode="popLayout">
            {todos.map(todo => (
              <TodoItem
                key={todo.id}
                todo={todo}
                onToggle={onToggle}
                onDelete={onDelete}
                onEdit={onEdit}
              />
            ))}
          </AnimatePresence>
        </div>
      </SortableContext>
      <DragOverlay>
        {activeItem && (
          <div style={{ opacity: 0.85, transform: 'rotate(1.5deg)', pointerEvents: 'none' }}>
            <TodoItem
              todo={activeItem}
              onToggle={() => {}} onDelete={() => {}} onEdit={() => {}}
            />
          </div>
        )}
      </DragOverlay>
    </DndContext>
  )
}
