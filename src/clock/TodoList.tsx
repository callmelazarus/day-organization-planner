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
        <button type="submit" style={{ backgroundColor: 'var(--btn-add-bg)', color: 'var(--btn-add-text)' }}>
          Add
        </button>
        <button
          type="button"
          onClick={() => setIsClearConfirmOpen(true)}
          disabled={todos.length === 0}
          aria-label="Clear all tasks"
          style={{
            backgroundColor: 'var(--btn-danger-bg)',
            color: 'var(--btn-danger-text)',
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
                    style={{ backgroundColor: 'var(--btn-done-bg)', color: 'var(--btn-done-text)' }}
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
                      backgroundColor: 'var(--btn-move-bg)',
                      color: 'var(--btn-move-text)',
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
                  style={{ backgroundColor: 'var(--btn-danger-bg)', color: 'var(--btn-danger-text)' }}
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
