import { useState, useMemo } from 'react';
import { Check, Plus, Trash2, CheckCircle2 } from 'lucide-react';
import { TEAM_MEMBERS } from '../data/seedData';
import { formatShortDate, getTodayIso } from '../utils/format';

const PRIORITY_BADGE = {
  high: { label: 'High', cls: 'badge-danger' },
  medium: { label: 'Medium', cls: 'badge-warning' },
  low: { label: 'Low', cls: 'badge-neutral' },
};

export function TasksView({
  tasks,
  defaultOwner,
  onCreate,
  onToggle,
  onDelete,
  onSelectLead,
}) {
  const today = getTodayIso();
  const [filter, setFilter] = useState('all');
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('medium');
  const [type, setType] = useState('Call');
  const [dueDate, setDueDate] = useState(today);
  const [assignee, setAssignee] = useState(defaultOwner || TEAM_MEMBERS[0].name);
  const [linkedEntity, setLinkedEntity] = useState('');

  const counts = useMemo(() => {
    const open = tasks.filter((t) => !t.completed);
    return {
      all: open.length,
      today: open.filter((t) => t.dueDate === today).length,
      overdue: open.filter((t) => t.dueDate < today).length,
      upcoming: open.filter((t) => t.dueDate > today).length,
      completed: tasks.filter((t) => t.completed).length,
    };
  }, [tasks, today]);

  const filtered = useMemo(() => {
    return tasks
      .filter((t) => {
        if (filter === 'completed') return t.completed;
        if (t.completed) return false;
        if (filter === 'today') return t.dueDate === today;
        if (filter === 'overdue') return t.dueDate < today;
        if (filter === 'upcoming') return t.dueDate > today;
        return true;
      })
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  }, [tasks, filter, today]);

  const handleQuickAdd = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    onCreate({
      title,
      type,
      priority,
      dueDate,
      assignee,
      linkedEntity: linkedEntity || 'General',
    });
    setTitle('');
    setLinkedEntity('');
  };

  return (
    <>
      <form className="quick-add-bar" onSubmit={handleQuickAdd}>
        <input
          type="text"
          className="filter-input"
          placeholder="Add a follow-up task, audit, or creative review..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <input
          type="text"
          className="filter-input"
          placeholder="Account / Lead"
          value={linkedEntity}
          onChange={(e) => setLinkedEntity(e.target.value)}
          style={{ flex: '0 1 160px', minWidth: 130 }}
        />
        <select
          className="filter-select"
          value={type}
          onChange={(e) => setType(e.target.value)}
          aria-label="Task type"
        >
          <option value="Call">Call</option>
          <option value="Email">Email</option>
          <option value="Meeting">Meeting</option>
          <option value="Creative Review">Creative Review</option>
          <option value="Report">Report</option>
        </select>
        <select
          className="filter-select"
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
          aria-label="Priority"
        >
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
        <input
          type="date"
          className="filter-select"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          aria-label="Due date"
        />
        <select
          className="filter-select"
          value={assignee}
          onChange={(e) => setAssignee(e.target.value)}
          aria-label="Assignee"
        >
          {TEAM_MEMBERS.map((m) => (
            <option key={m.id} value={m.name}>{m.name}</option>
          ))}
        </select>
        <button type="submit" className="btn btn-primary">
          <Plus size={15} /> Add Task
        </button>
      </form>

      <div className="toolbar">
        <div className="segmented" role="tablist" aria-label="Task filters">
          {[
            { id: 'all', label: `Open (${counts.all})` },
            { id: 'overdue', label: `Overdue (${counts.overdue})` },
            { id: 'today', label: `Today (${counts.today})` },
            { id: 'upcoming', label: `Upcoming (${counts.upcoming})` },
            { id: 'completed', label: `Completed (${counts.completed})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`seg-btn ${filter === tab.id ? 'active' : ''}`}
              onClick={() => setFilter(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="card">
        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <CheckCircle2 size={20} />
            </div>
            <h3>No tasks in this view</h3>
            <p>Everything here is clear. Use the quick-add bar above to schedule the next follow-up.</p>
          </div>
        ) : (
          <div className="task-list">
            {filtered.map((task) => {
              const prio = PRIORITY_BADGE[task.priority] || PRIORITY_BADGE.medium;
              const statusClass = task.completed
                ? 'upcoming'
                : task.dueDate < today
                ? 'overdue'
                : task.dueDate === today
                ? 'today'
                : 'upcoming';
              const dueLabel = task.completed
                ? `Done · ${formatShortDate(task.dueDate)}`
                : task.dueDate < today
                ? `Overdue · ${formatShortDate(task.dueDate)}`
                : task.dueDate === today
                ? 'Due today'
                : formatShortDate(task.dueDate);

              return (
                <div key={task.id} className="task-row">
                  <div className="task-left">
                    <button
                      type="button"
                      className={`task-check ${task.completed ? 'checked' : ''}`}
                      onClick={() => onToggle(task.id)}
                      aria-label={`Toggle ${task.title}`}
                    >
                      {task.completed && <Check size={12} strokeWidth={3} />}
                    </button>
                    <div style={{ minWidth: 0 }}>
                      <div className={`task-title ${task.completed ? 'done' : ''}`}>{task.title}</div>
                      <div className="task-meta">
                        <span className="tag-chip">{task.type}</span>
                        {task.linkedLeadId ? (
                          <button
                            type="button"
                            onClick={() => onSelectLead(task.linkedLeadId)}
                            style={{
                              border: 'none',
                              background: 'transparent',
                              padding: 0,
                              color: 'var(--accent)',
                              fontWeight: 600,
                              fontSize: 12,
                            }}
                          >
                            {task.linkedEntity}
                          </button>
                        ) : (
                          <span>{task.linkedEntity}</span>
                        )}
                        <span>· {task.assignee}</span>
                      </div>
                    </div>
                  </div>
                  <div className="task-right">
                    <span className={`due-text ${statusClass}`}>{dueLabel}</span>
                    <span className={`badge ${prio.cls}`}>{prio.label}</span>
                    <button
                      type="button"
                      className="btn-icon"
                      onClick={() => onDelete(task.id)}
                      aria-label={`Delete ${task.title}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
