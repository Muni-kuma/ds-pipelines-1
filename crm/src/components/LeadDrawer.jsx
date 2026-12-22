import { useState } from 'react';
import {
  X,
  Pencil,
  Trash2,
  Mail,
  Phone,
  Calendar,
  FileText,
  Plus,
  Check,
} from 'lucide-react';
import { PIPELINE_STAGES } from '../data/seedData';
import {
  formatMoney,
  formatShortDate,
  getRelativeTime,
  getInitials,
  getAvatarPalette,
  getTodayIso,
} from '../utils/format';

export function LeadDrawer({
  lead,
  activities,
  tasks,
  currency,
  onClose,
  onEdit,
  onDelete,
  onMoveStage,
  onLogActivity,
  onCreateTask,
  onToggleTask,
}) {
  const [actType, setActType] = useState('call');
  const [actNote, setActNote] = useState('');
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDue, setTaskDue] = useState(getTodayIso());

  if (!lead) return null;

  const palette = getAvatarPalette(lead.company);
  const leadActivities = activities.filter((a) => a.leadId === lead.id);
  const leadTasks = tasks.filter((t) => t.linkedLeadId === lead.id);

  const handleLog = (e) => {
    e.preventDefault();
    if (!actNote.trim()) return;
    const labels = {
      call: 'Call logged',
      email: 'Email logged',
      meeting: 'Meeting logged',
      note: 'Note added',
    };
    onLogActivity(lead.id, {
      type: actType,
      title: labels[actType] || 'Activity logged',
      description: actNote,
    });
    setActNote('');
  };

  const handleAddTask = (e) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    onCreateTask({
      title: taskTitle,
      dueDate: taskDue,
      type: 'Call',
      priority: 'medium',
      linkedEntity: lead.company,
      linkedLeadId: lead.id,
      assignee: lead.owner,
    });
    setTaskTitle('');
  };

  return (
    <div className="backdrop drawer-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Lead details">
      <div className="drawer" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
            <span
              className="avatar avatar-lg"
              style={{ background: palette.bg, color: palette.text }}
            >
              {getInitials(lead.company)}
            </span>
            <div style={{ minWidth: 0 }}>
              <h2 className="modal-title" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {lead.company}
              </h2>
              <p className="card-desc">{lead.name} · {lead.source}</p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 4 }}>
            <button type="button" className="btn-icon bordered" onClick={() => onEdit(lead)} aria-label="Edit lead">
              <Pencil size={15} />
            </button>
            <button type="button" className="btn-icon bordered" onClick={onClose} aria-label="Close drawer">
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="drawer-body">
          {/* Deal value + Stage switcher */}
          <div>
            <div style={{ fontSize: 11.5, color: 'var(--ink-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Estimated Deal Value
            </div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 700, marginTop: 2 }} className="tabular">
              {formatMoney(lead.value, currency)}
            </div>
            <div style={{ marginTop: 12 }} className="stage-pills">
              {PIPELINE_STAGES.map((st) => {
                const active = lead.stage === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    className={`stage-pill ${active ? 'active' : ''}`}
                    style={
                      active
                        ? { background: st.softBg, color: st.color, borderColor: st.color }
                        : undefined
                    }
                    onClick={() => onMoveStage(lead.id, st.id)}
                  >
                    <span className="badge-dot" style={{ background: st.color }} />
                    {st.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Attribution Info Grid */}
          <div className="info-grid">
            <div className="info-item">
              <span className="info-label">Email</span>
              <span className="info-value">{lead.email || '—'}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Phone</span>
              <span className="info-value">{lead.phone || '—'}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Campaign</span>
              <span className="info-value">{lead.campaign || '—'}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Owner</span>
              <span className="info-value">{lead.owner}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Lead Score</span>
              <span className="info-value tabular">{lead.score} / 100</span>
            </div>
            <div className="info-item">
              <span className="info-label">Last Contact</span>
              <span className="info-value">{formatShortDate(lead.lastContacted)}</span>
            </div>
          </div>

          {lead.notes && (
            <div>
              <div className="section-title" style={{ marginBottom: 6 }}>Notes</div>
              <p style={{ fontSize: 13, color: 'var(--ink-secondary)', lineHeight: 1.55 }}>
                {lead.notes}
              </p>
            </div>
          )}

          {/* Linked Follow-Up Tasks */}
          <div className="section-divider">
            <div className="section-title">Follow-Up Tasks ({leadTasks.length})</div>
            <form onSubmit={handleAddTask} style={{ display: 'flex', gap: 8 }}>
              <input
                type="text"
                className="form-input"
                placeholder="Schedule a follow-up..."
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                style={{ flex: 1 }}
              />
              <input
                type="date"
                className="form-input"
                value={taskDue}
                onChange={(e) => setTaskDue(e.target.value)}
                style={{ width: 136 }}
              />
              <button type="submit" className="btn btn-secondary" aria-label="Add follow-up">
                <Plus size={15} />
              </button>
            </form>
            {leadTasks.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {leadTasks.map((t) => (
                  <div
                    key={t.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                      padding: '8px 10px',
                      background: 'var(--bg-subtle)',
                      borderRadius: 8,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
                      <button
                        type="button"
                        className={`task-check ${t.completed ? 'checked' : ''}`}
                        onClick={() => onToggleTask(t.id)}
                      >
                        {t.completed && <Check size={11} strokeWidth={3} />}
                      </button>
                      <span className={`task-title ${t.completed ? 'done' : ''}`} style={{ fontSize: 12.5 }}>
                        {t.title}
                      </span>
                    </div>
                    <span style={{ fontSize: 11.5, color: 'var(--ink-muted)', whiteSpace: 'nowrap' }}>
                      {formatShortDate(t.dueDate)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Log Activity */}
          <div className="section-divider">
            <div className="section-title">Log Activity</div>
            <div className="segmented">
              {[
                { id: 'call', label: 'Call', icon: Phone },
                { id: 'email', label: 'Email', icon: Mail },
                { id: 'meeting', label: 'Meeting', icon: Calendar },
                { id: 'note', label: 'Note', icon: FileText },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`seg-btn ${actType === item.id ? 'active' : ''}`}
                    onClick={() => setActType(item.id)}
                  >
                    <Icon size={12} /> {item.label}
                  </button>
                );
              })}
            </div>
            <form onSubmit={handleLog} style={{ display: 'flex', gap: 8 }}>
              <input
                type="text"
                className="form-input"
                placeholder={`Add ${actType} summary...`}
                value={actNote}
                onChange={(e) => setActNote(e.target.value)}
                style={{ flex: 1 }}
              />
              <button type="submit" className="btn btn-primary btn-sm" style={{ height: 36 }}>
                Log
              </button>
            </form>

            <div className="activity-feed" style={{ marginTop: 6 }}>
              {leadActivities.length === 0 ? (
                <p style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>No activity recorded yet.</p>
              ) : (
                leadActivities.map((act) => (
                  <div
                    key={act.id}
                    style={{
                      padding: '10px 12px',
                      border: '1px solid var(--border)',
                      borderRadius: 8,
                    }}
                  >
                    <div className="activity-head">
                      <span className="activity-title">{act.title}</span>
                      <span className="activity-time">{getRelativeTime(act.timestamp)}</span>
                    </div>
                    <p className="activity-desc">{act.description}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="drawer-footer" style={{ justifyContent: 'space-between' }}>
          <button type="button" className="btn btn-danger btn-sm" onClick={() => onDelete(lead)}>
            <Trash2 size={14} /> Delete Lead
          </button>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
