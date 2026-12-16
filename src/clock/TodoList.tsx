import { useState } from 'react';
import type { FormEvent, ReactElement } from 'react';
import { ConfirmModal } from './ConfirmModal';
import { MOBILE_BREAKPOINT_PX, useIsMobile } from './useIsMobile';
import type { Todo } from './types';

export interface TodoListProps {
  todos: Todo[];
  onAdd: (text: string) => void;
  onDelete: (id: string) => void;
  onToggleStar: (id: string) => void;
  onToggleDone: (id: string) => void;
  onMoveUp: (id: string) => void;
  onClearAll: () => void;
}

export function TodoList({
  todos,
  onAdd,
  onDelete,
  onToggleStar,
  onToggleDone,
  onMoveUp,
  onClearAll,
}: TodoListProps): ReactElement {
  const [text, setText] = useState('');
  const [isClearConfirmOpen, setIsClearConfirmOpen] = useState(false);
  const isMobile = useIsMobile(MOBILE_BREAKPOINT_PX);

  const orderedTodos = [...todos].sort((a, b) => {
    if (a.done !== b.done) return Number(a.done) - Number(b.done);
    return Number(b.starred) - Number(a.starred);
  });

  function handleSubmit(event: FormEvent): void {
    event.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    onAdd(trimmed);
    setText('');
  }

  return (
    <div
      data-testid="todo-list"
      style={{
        width: '100%',
        maxWidth: isMobile ? 360 : 640,
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
        padding: 16,
        borderRadius: 12,
        backgroundColor: 'var(--todo-bg)',
        color: 'var(--todo-text)',
      }}
    >
      <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 8 }}>
        <input
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Keep going!"
          style={{
            flex: 1,
            padding: '8px 12px',
            fontSize: '1rem',
            borderRadius: 8,
            border: '1px solid var(--todo-input-border)',
            backgroundColor: 'var(--todo-input-bg)',
            color: 'var(--todo-text)',
          }}
        />
        <button type="submit" style={{ backgroundColor: '#2f6b40', color: '#dff2e4' }}>
          Add
        </button>
        <button
          type="button"
          onClick={() => setIsClearConfirmOpen(true)}
          disabled={todos.length === 0}
          aria-label="Clear all tasks"
          style={{
            backgroundColor: '#8a3a3a',
            color: '#f5d9d9',
            opacity: todos.length === 0 ? 0.4 : 1,
            cursor: todos.length === 0 ? 'not-allowed' : 'pointer',
          }}
        >
          🗑️
        </button>
      </form>

      {orderedTodos.length === 0 ? (
        <p style={{ margin: 0, fontSize: '2rem' }}>💪</p>
      ) : (
        <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
          {orderedTodos.map((todo, index) => {
            const canMoveUp = index > 0 && orderedTodos[index - 1].starred === todo.starred;
            return (
              <li
                key={todo.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '6px 10px',
                  borderRadius: 8,
                  backgroundColor: todo.starred ? 'var(--todo-row-star-bg)' : 'var(--todo-row-bg)',
                }}
              >
                <button
                  type="button"
                  onClick={() => onToggleStar(todo.id)}
                  aria-label={todo.starred ? 'Unstar' : 'Star'}
                  style={{ backgroundColor: 'transparent', border: 'none', cursor: 'pointer', fontSize: '1.1rem' }}
                >
                  {todo.starred ? '★' : '☆'}
                </button>
                <span
                  style={{
                    flex: 1,
                    textDecoration: todo.done ? 'line-through' : 'none',
                  }}
                >
                  {todo.text}
                </span>
                {!isMobile && (
                  <button
                    type="button"
                    onClick={() => onToggleDone(todo.id)}
                    style={{ backgroundColor: '#2f5fa8', color: '#dbe6f7' }}
                  >
                    Done
                  </button>
                )}
                {!isMobile && (
                  <button
                    type="button"
                    onClick={() => onMoveUp(todo.id)}
                    disabled={!canMoveUp}
                    aria-label="Move up"
                    style={{
                      backgroundColor: '#4a6a8a',
                      color: '#dbe9f5',
                      opacity: canMoveUp ? 1 : 0.4,
                      cursor: canMoveUp ? 'pointer' : 'not-allowed',
                    }}
                  >
                    ↑
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onDelete(todo.id)}
                  style={{ backgroundColor: '#8a3a3a', color: '#f5d9d9' }}
                >
                  Delete
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {isClearConfirmOpen && (
        <ConfirmModal
          message="Clear all todos?"
          confirmLabel="Clear"
          onConfirm={() => {
            onClearAll();
            setIsClearConfirmOpen(false);
          }}
          onCancel={() => setIsClearConfirmOpen(false)}
        />
      )}
    </div>
  );
}
