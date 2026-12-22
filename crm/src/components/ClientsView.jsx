import { useState, useMemo } from 'react';
import { Plus, Search, Pencil, Trash2, X, Mail } from 'lucide-react';
import { CHANNELS, TEAM_MEMBERS } from '../data/seedData';
import {
  formatMoney,
  formatShortDate,
  getInitials,
  getAvatarPalette,
  getTodayIso,
} from '../utils/format';

const HEALTH_META = {
  healthy: { label: 'Healthy', cls: 'badge-success' },
  onboarding: { label: 'Onboarding', cls: 'badge-info' },
  at_risk: { label: 'At Risk', cls: 'badge-danger' },
};

function ClientModal({ open, initial, defaultOwner, onClose, onSave }) {
  if (!open) return null;
  return (
    <ClientModalInner
      isEdit={Boolean(initial)}
      seed={{
        name: initial?.name || '',
        industry: initial?.industry || '',
        contactName: initial?.contactName || '',
        email: initial?.email || '',
        retainer: initial ? String(initial.retainer) : '',
        health: initial?.health || 'healthy',
        tier: initial?.tier || 'Growth',
        owner: initial?.owner || defaultOwner || TEAM_MEMBERS[0].name,
        renewalDate: initial?.renewalDate || getTodayIso(),
        channels: initial?.channels || ['Google Ads'],
        notes: initial?.notes || '',
      }}
      onClose={onClose}
      onSave={onSave}
    />
  );
}

function ClientModalInner({ isEdit, seed, onClose, onSave }) {
  const [form, setForm] = useState(seed);
  const [error, setError] = useState('');

  const toggleChannel = (chId) => {
    setForm((prev) => ({
      ...prev,
      channels: prev.channels.includes(chId)
        ? prev.channels.filter((c) => c !== chId)
        : [...prev.channels, chId],
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.contactName.trim()) {
      setError('Client company and primary contact are required.');
      return;
    }
    onSave({ ...form, retainer: Number(form.retainer) || 0 });
    onClose();
  };

  return (
    <div className="backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2 className="modal-title">{isEdit ? 'Edit Client Account' : 'Add Retainer Client'}</h2>
            <p className="card-desc">Track monthly retainer, account health, and active channels</p>
          </div>
          <button type="button" className="btn-icon" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
          <div className="modal-body">
            {error && (
              <div style={{ background: 'var(--red-soft)', color: 'var(--red)', padding: '9px 12px', borderRadius: 8, fontSize: 12.5 }}>
                {error}
              </div>
            )}
            <div className="form-grid">
              <label className="form-field">
                <span className="form-label">Client Company *</span>
                <input
                  type="text"
                  className="form-input"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </label>
              <label className="form-field">
                <span className="form-label">Industry</span>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. B2B SaaS"
                  value={form.industry}
                  onChange={(e) => setForm({ ...form, industry: e.target.value })}
                />
              </label>
              <label className="form-field">
                <span className="form-label">Primary Contact *</span>
                <input
                  type="text"
                  className="form-input"
                  value={form.contactName}
                  onChange={(e) => setForm({ ...form, contactName: e.target.value })}
                />
              </label>
              <label className="form-field">
                <span className="form-label">Email</span>
                <input
                  type="email"
                  className="form-input"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </label>
              <label className="form-field">
                <span className="form-label">Monthly Retainer (USD base)</span>
                <input
                  type="number"
                  min="0"
                  step="100"
                  className="form-input tabular"
                  value={form.retainer}
                  onChange={(e) => setForm({ ...form, retainer: e.target.value })}
                />
              </label>
              <label className="form-field">
                <span className="form-label">Renewal Date</span>
                <input
                  type="date"
                  className="form-input"
                  value={form.renewalDate}
                  onChange={(e) => setForm({ ...form, renewalDate: e.target.value })}
                />
              </label>
              <label className="form-field">
                <span className="form-label">Retainer Tier</span>
                <select
                  className="form-select"
                  value={form.tier}
                  onChange={(e) => setForm({ ...form, tier: e.target.value })}
                >
                  <option value="Core">Core</option>
                  <option value="Growth">Growth</option>
                  <option value="Enterprise">Enterprise</option>
                </select>
              </label>
              <label className="form-field">
                <span className="form-label">Account Health</span>
                <select
                  className="form-select"
                  value={form.health}
                  onChange={(e) => setForm({ ...form, health: e.target.value })}
                >
                  <option value="healthy">Healthy</option>
                  <option value="onboarding">Onboarding</option>
                  <option value="at_risk">At Risk</option>
                </select>
              </label>
              <label className="form-field full">
                <span className="form-label">Account Strategist</span>
                <select
                  className="form-select"
                  value={form.owner}
                  onChange={(e) => setForm({ ...form, owner: e.target.value })}
                >
                  {TEAM_MEMBERS.map((m) => (
                    <option key={m.id} value={m.name}>{m.name}</option>
                  ))}
                </select>
              </label>
              <div className="form-field full">
                <span className="form-label">Active Channels</span>
                <div className="stage-pills" style={{ marginTop: 4 }}>
                  {CHANNELS.map((ch) => {
                    const active = form.channels.includes(ch.id);
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        className={`stage-pill ${active ? 'active' : ''}`}
                        style={active ? { background: ch.softBg, color: ch.color, borderColor: ch.color } : undefined}
                        onClick={() => toggleChannel(ch.id)}
                      >
                        {ch.id}
                      </button>
                    );
                  })}
                </div>
              </div>
              <label className="form-field full">
                <span className="form-label">Account Notes</span>
                <textarea
                  className="form-textarea"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                />
              </label>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">{isEdit ? 'Save Client' : 'Add Client'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function ClientsView({
  clients,
  currency,
  defaultOwner,
  onCreate,
  onUpdate,
  onRequestDelete,
}) {
  const [query, setQuery] = useState('');
  const [healthFilter, setHealthFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return clients.filter((c) => {
      if (healthFilter !== 'all' && c.health !== healthFilter) return false;
      if (
        q &&
        !c.name.toLowerCase().includes(q) &&
        !c.industry.toLowerCase().includes(q) &&
        !c.contactName.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [clients, query, healthFilter]);

  const mrr = clients.reduce((s, c) => s + c.retainer, 0);
  const healthyCount = clients.filter((c) => c.health === 'healthy').length;
  const riskCount = clients.filter((c) => c.health === 'at_risk').length;

  return (
    <>
      <div className="kanban-stats-strip">
        <div className="mini-stat">
          <div>
            <div className="mini-stat-label">Active Clients</div>
            <div className="mini-stat-val tabular">{clients.length}</div>
          </div>
          <span className="badge badge-neutral">Portfolio</span>
        </div>
        <div className="mini-stat">
          <div>
            <div className="mini-stat-label">Monthly Retainer (MRR)</div>
            <div className="mini-stat-val tabular">{formatMoney(mrr, currency, { compact: true })}</div>
          </div>
          <span className="badge badge-accent">Recurring</span>
        </div>
        <div className="mini-stat">
          <div>
            <div className="mini-stat-label">Healthy Accounts</div>
            <div className="mini-stat-val tabular">{healthyCount}</div>
          </div>
          <span className="badge badge-success">Stable</span>
        </div>
        <div className="mini-stat">
          <div>
            <div className="mini-stat-label">Needs Attention</div>
            <div className="mini-stat-val tabular">{riskCount}</div>
          </div>
          <span className={`badge ${riskCount > 0 ? 'badge-danger' : 'badge-neutral'}`}>
            {riskCount > 0 ? 'At Risk' : 'Clear'}
          </span>
        </div>
      </div>

      <div className="toolbar">
        <div className="toolbar-group">
          <div className="filter-input-wrap">
            <Search size={14} />
            <input
              type="text"
              className="filter-input"
              placeholder="Search clients or industries..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <select
            className="filter-select"
            value={healthFilter}
            onChange={(e) => setHealthFilter(e.target.value)}
          >
            <option value="all">All health states</option>
            <option value="healthy">Healthy</option>
            <option value="onboarding">Onboarding</option>
            <option value="at_risk">At Risk</option>
          </select>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
        >
          <Plus size={14} /> Add Client
        </button>
      </div>

      <div className="three-col-grid">
        {filtered.map((client) => {
          const palette = getAvatarPalette(client.name);
          const health = HEALTH_META[client.health] || HEALTH_META.healthy;
          return (
            <article key={client.id} className="campaign-card">
              <div className="campaign-card-head">
                <div style={{ display: 'flex', alignItems: 'center', gap: 11, minWidth: 0 }}>
                  <span
                    className="avatar"
                    style={{ background: palette.bg, color: palette.text, width: 38, height: 38 }}
                  >
                    {getInitials(client.name)}
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <h3
                      className="card-title"
                      style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
                    >
                      {client.name}
                    </h3>
                    <div className="cell-sub">{client.industry} · {client.tier}</div>
                  </div>
                </div>
                <span className={`badge ${health.cls}`}>{health.label}</span>
              </div>

              <div className="campaign-metrics" style={{ gridTemplateColumns: '1fr 1fr' }}>
                <div className="metric-pair">
                  <span>Monthly Retainer</span>
                  <strong className="tabular">{formatMoney(client.retainer, currency)}</strong>
                </div>
                <div className="metric-pair">
                  <span>Renewal</span>
                  <strong>{formatShortDate(client.renewalDate)}</strong>
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                {client.channels.map((ch) => (
                  <span key={ch} className="tag-chip">{ch}</span>
                ))}
              </div>

              {client.notes && (
                <p style={{ fontSize: 12.5, color: 'var(--ink-secondary)', lineHeight: 1.5 }}>
                  {client.notes}
                </p>
              )}

              <div className="campaign-actions" style={{ paddingTop: 8, borderTop: '1px solid var(--bg-subtle)' }}>
                <div style={{ fontSize: 12, color: 'var(--ink-muted)', display: 'flex', alignItems: 'center', gap: 5, minWidth: 0 }}>
                  <Mail size={12} />
                  <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {client.contactName}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button
                    type="button"
                    className="btn-icon bordered"
                    onClick={() => {
                      setEditing(client);
                      setModalOpen(true);
                    }}
                    aria-label={`Edit ${client.name}`}
                  >
                    <Pencil size={13} />
                  </button>
                  <button
                    type="button"
                    className="btn-icon bordered"
                    onClick={() => onRequestDelete(client)}
                    aria-label={`Delete ${client.name}`}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <ClientModal
        key={editing?.id || (modalOpen ? 'new' : 'closed')}
        open={modalOpen}
        initial={editing}
        defaultOwner={defaultOwner}
        onClose={() => setModalOpen(false)}
        onSave={(data) => {
          if (editing) onUpdate(editing.id, data);
          else onCreate(data);
        }}
      />
    </>
  );
}
