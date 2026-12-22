import { useState, useMemo } from 'react';
import {
  Plus,
  Search,
  Pause,
  Play,
  Pencil,
  Trash2,
  LayoutGrid,
  Table2,
  X,
} from 'lucide-react';
import { CHANNELS, TEAM_MEMBERS } from '../data/seedData';
import { formatMoney, formatNumber, formatPercent, getTodayIso } from '../utils/format';

const STATUS_BADGE = {
  active: { label: 'Active', cls: 'badge-success' },
  paused: { label: 'Paused', cls: 'badge-warning' },
  scheduled: { label: 'Scheduled', cls: 'badge-info' },
  completed: { label: 'Completed', cls: 'badge-neutral' },
};

function CampaignModal({ open, initial, defaultOwner, onClose, onSave }) {
  if (!open) return null;

  const isEdit = Boolean(initial);
  const current = {
    name: initial?.name ?? '',
    channel: initial?.channel ?? 'Google Ads',
    status: initial?.status ?? 'active',
    budget: initial ? String(initial.budget) : '',
    spent: initial ? String(initial.spent) : '0',
    impressions: initial ? String(initial.impressions) : '0',
    clicks: initial ? String(initial.clicks) : '0',
    leads: initial ? String(initial.leads) : '0',
    conversions: initial ? String(initial.conversions) : '0',
    revenue: initial ? String(initial.revenue) : '0',
    owner: initial?.owner ?? defaultOwner ?? TEAM_MEMBERS[0].name,
    startDate: initial?.startDate ?? getTodayIso(),
    endDate: initial?.endDate ?? getTodayIso(),
  };

  return (
    <CampaignModalInner
      isEdit={isEdit}
      seed={current}
      onClose={onClose}
      onSave={onSave}
    />
  );
}

function CampaignModalInner({ isEdit, seed, onClose, onSave }) {
  const [form, setForm] = useState(seed);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setError('Campaign name is required.');
      return;
    }
    onSave({
      ...form,
      budget: Number(form.budget) || 0,
      spent: Number(form.spent) || 0,
      impressions: Number(form.impressions) || 0,
      clicks: Number(form.clicks) || 0,
      leads: Number(form.leads) || 0,
      conversions: Number(form.conversions) || 0,
      revenue: Number(form.revenue) || 0,
    });
    onClose();
  };

  return (
    <div className="backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2 className="modal-title">{isEdit ? 'Edit Campaign' : 'New Campaign'}</h2>
            <p className="card-desc">Track budget, delivery metrics, and attributed revenue</p>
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
              <label className="form-field full">
                <span className="form-label">Campaign Name *</span>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Q1 Retargeting Burst"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </label>
              <label className="form-field">
                <span className="form-label">Channel</span>
                <select
                  className="form-select"
                  value={form.channel}
                  onChange={(e) => setForm({ ...form, channel: e.target.value })}
                >
                  {CHANNELS.map((c) => (
                    <option key={c.id} value={c.id}>{c.id}</option>
                  ))}
                </select>
              </label>
              <label className="form-field">
                <span className="form-label">Status</span>
                <select
                  className="form-select"
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                >
                  <option value="active">Active</option>
                  <option value="paused">Paused</option>
                  <option value="scheduled">Scheduled</option>
                  <option value="completed">Completed</option>
                </select>
              </label>
              <label className="form-field">
                <span className="form-label">Total Budget (USD base)</span>
                <input
                  type="number"
                  min="0"
                  className="form-input tabular"
                  value={form.budget}
                  onChange={(e) => setForm({ ...form, budget: e.target.value })}
                />
              </label>
              <label className="form-field">
                <span className="form-label">Spent to Date</span>
                <input
                  type="number"
                  min="0"
                  className="form-input tabular"
                  value={form.spent}
                  onChange={(e) => setForm({ ...form, spent: e.target.value })}
                />
              </label>
              <label className="form-field">
                <span className="form-label">Leads Generated</span>
                <input
                  type="number"
                  min="0"
                  className="form-input tabular"
                  value={form.leads}
                  onChange={(e) => setForm({ ...form, leads: e.target.value })}
                />
              </label>
              <label className="form-field">
                <span className="form-label">Attributed Revenue</span>
                <input
                  type="number"
                  min="0"
                  className="form-input tabular"
                  value={form.revenue}
                  onChange={(e) => setForm({ ...form, revenue: e.target.value })}
                />
              </label>
              <label className="form-field">
                <span className="form-label">Impressions</span>
                <input
                  type="number"
                  min="0"
                  className="form-input tabular"
                  value={form.impressions}
                  onChange={(e) => setForm({ ...form, impressions: e.target.value })}
                />
              </label>
              <label className="form-field">
                <span className="form-label">Clicks</span>
                <input
                  type="number"
                  min="0"
                  className="form-input tabular"
                  value={form.clicks}
                  onChange={(e) => setForm({ ...form, clicks: e.target.value })}
                />
              </label>
              <label className="form-field">
                <span className="form-label">Conversions</span>
                <input
                  type="number"
                  min="0"
                  className="form-input tabular"
                  value={form.conversions}
                  onChange={(e) => setForm({ ...form, conversions: e.target.value })}
                />
              </label>
              <label className="form-field">
                <span className="form-label">Owner</span>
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
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">{isEdit ? 'Save Changes' : 'Create Campaign'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function CampaignsView({
  campaigns,
  currency,
  defaultOwner,
  onCreate,
  onUpdate,
  onToggleStatus,
  onRequestDelete,
}) {
  const [viewMode, setViewMode] = useState('grid');
  const [query, setQuery] = useState('');
  const [channelFilter, setChannelFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return campaigns.filter((c) => {
      if (channelFilter !== 'all' && c.channel !== channelFilter) return false;
      if (statusFilter !== 'all' && c.status !== statusFilter) return false;
      if (q && !c.name.toLowerCase().includes(q) && !c.channel.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [campaigns, query, channelFilter, statusFilter]);

  const totalBudget = filtered.reduce((s, c) => s + c.budget, 0);
  const totalSpent = filtered.reduce((s, c) => s + c.spent, 0);
  const totalRev = filtered.reduce((s, c) => s + c.revenue, 0);
  const totalLeads = filtered.reduce((s, c) => s + c.leads, 0);

  return (
    <>
      <div className="kanban-stats-strip">
        <div className="mini-stat">
          <div>
            <div className="mini-stat-label">Total Budget</div>
            <div className="mini-stat-val tabular">{formatMoney(totalBudget, currency, { compact: true })}</div>
          </div>
          <span className="badge badge-neutral">{filtered.length} campaigns</span>
        </div>
        <div className="mini-stat">
          <div>
            <div className="mini-stat-label">Spent to Date</div>
            <div className="mini-stat-val tabular">{formatMoney(totalSpent, currency, { compact: true })}</div>
          </div>
          <span className="badge badge-info tabular">
            {totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0}%
          </span>
        </div>
        <div className="mini-stat">
          <div>
            <div className="mini-stat-label">Campaign Leads</div>
            <div className="mini-stat-val tabular">{formatNumber(totalLeads)}</div>
          </div>
          <span className="badge badge-accent tabular">
            {totalLeads > 0 ? formatMoney(totalSpent / totalLeads, currency) : '—'} CPL
          </span>
        </div>
        <div className="mini-stat">
          <div>
            <div className="mini-stat-label">Attributed Revenue</div>
            <div className="mini-stat-val tabular">{formatMoney(totalRev, currency, { compact: true })}</div>
          </div>
          <span className="badge badge-success tabular">
            {totalSpent > 0 ? (totalRev / totalSpent).toFixed(1) : '0.0'}x ROAS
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
              placeholder="Search campaigns..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <select
            className="filter-select"
            value={channelFilter}
            onChange={(e) => setChannelFilter(e.target.value)}
          >
            <option value="all">All channels</option>
            {CHANNELS.map((c) => (
              <option key={c.id} value={c.id}>{c.id}</option>
            ))}
          </select>
          <select
            className="filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="paused">Paused</option>
            <option value="scheduled">Scheduled</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        <div className="toolbar-group">
          <div className="segmented">
            <button
              type="button"
              className={`seg-btn ${viewMode === 'grid' ? 'active' : ''}`}
              onClick={() => setViewMode('grid')}
            >
              <LayoutGrid size={13} /> Cards
            </button>
            <button
              type="button"
              className={`seg-btn ${viewMode === 'table' ? 'active' : ''}`}
              onClick={() => setViewMode('table')}
            >
              <Table2 size={13} /> Table
            </button>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
          >
            <Plus size={14} /> New Campaign
          </button>
        </div>
      </div>

      {viewMode === 'grid' ? (
        <div className="three-col-grid">
          {filtered.map((cmp) => {
            const ch = CHANNELS.find((c) => c.id === cmp.channel);
            const st = STATUS_BADGE[cmp.status] || STATUS_BADGE.active;
            const util = cmp.budget > 0 ? Math.min(100, Math.round((cmp.spent / cmp.budget) * 100)) : 0;
            const roas = cmp.spent > 0 ? (cmp.revenue / cmp.spent).toFixed(1) : '0.0';
            const ctr = cmp.impressions > 0 ? (cmp.clicks / cmp.impressions) * 100 : 0;

            return (
              <article key={cmp.id} className="campaign-card">
                <div className="campaign-card-head">
                  <div>
                    <span
                      className="badge"
                      style={{ background: ch?.softBg || 'var(--bg-subtle)', color: ch?.color || 'var(--ink-secondary)' }}
                    >
                      {cmp.channel}
                    </span>
                    <h3 className="campaign-name">{cmp.name}</h3>
                  </div>
                  <span className={`badge ${st.cls}`}>{st.label}</span>
                </div>

                <div className="campaign-metrics">
                  <div className="metric-pair">
                    <span>Leads</span>
                    <strong className="tabular">{formatNumber(cmp.leads)}</strong>
                  </div>
                  <div className="metric-pair">
                    <span>CTR</span>
                    <strong className="tabular">{formatPercent(ctr)}</strong>
                  </div>
                  <div className="metric-pair">
                    <span>ROAS</span>
                    <strong className="tabular" style={{ color: Number(roas) >= 3.5 ? 'var(--emerald)' : 'var(--ink-primary)' }}>
                      {roas}x
                    </strong>
                  </div>
                </div>

                <div className="spend-row">
                  <div className="spend-labels tabular">
                    <span>
                      Spend: <strong>{formatMoney(cmp.spent, currency, { compact: true })}</strong>
                    </span>
                    <span>
                      {util}% of {formatMoney(cmp.budget, currency, { compact: true })}
                    </span>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{
                        width: `${util}%`,
                        background: util > 90 ? 'var(--amber)' : ch?.color || 'var(--accent)',
                      }}
                    />
                  </div>
                </div>

                <div className="campaign-actions">
                  <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{cmp.owner}</span>
                  <div style={{ display: 'flex', gap: 4 }}>
                    {(cmp.status === 'active' || cmp.status === 'paused') && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => onToggleStatus(cmp.id)}
                      >
                        {cmp.status === 'active' ? <><Pause size={12} /> Pause</> : <><Play size={12} /> Resume</>}
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn-icon bordered"
                      onClick={() => {
                        setEditing(cmp);
                        setModalOpen(true);
                      }}
                      aria-label={`Edit ${cmp.name}`}
                    >
                      <Pencil size={13} />
                    </button>
                    <button
                      type="button"
                      className="btn-icon bordered"
                      onClick={() => onRequestDelete(cmp)}
                      aria-label={`Delete ${cmp.name}`}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="card">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Campaign</th>
                  <th>Status</th>
                  <th>Budget</th>
                  <th>Spent</th>
                  <th>Leads</th>
                  <th>CPL</th>
                  <th>Revenue</th>
                  <th>ROAS</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((cmp) => {
                  const st = STATUS_BADGE[cmp.status] || STATUS_BADGE.active;
                  const cpl = cmp.leads > 0 ? cmp.spent / cmp.leads : 0;
                  const roas = cmp.spent > 0 ? cmp.revenue / cmp.spent : 0;
                  return (
                    <tr key={cmp.id}>
                      <td>
                        <div className="cell-title">{cmp.name}</div>
                        <div className="cell-sub">{cmp.channel} · {cmp.owner}</div>
                      </td>
                      <td><span className={`badge ${st.cls}`}>{st.label}</span></td>
                      <td className="tabular">{formatMoney(cmp.budget, currency)}</td>
                      <td className="tabular">{formatMoney(cmp.spent, currency)}</td>
                      <td className="tabular" style={{ fontWeight: 600 }}>{formatNumber(cmp.leads)}</td>
                      <td className="tabular">{cpl > 0 ? formatMoney(cpl, currency) : '—'}</td>
                      <td className="tabular" style={{ fontWeight: 600 }}>{formatMoney(cmp.revenue, currency)}</td>
                      <td>
                        <span className={`badge ${roas >= 3.5 ? 'badge-success' : 'badge-info'} tabular`}>
                          {roas.toFixed(1)}x
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 4 }}>
                          {(cmp.status === 'active' || cmp.status === 'paused') && (
                            <button
                              type="button"
                              className="btn-icon bordered"
                              onClick={() => onToggleStatus(cmp.id)}
                              aria-label="Toggle campaign status"
                            >
                              {cmp.status === 'active' ? <Pause size={13} /> : <Play size={13} />}
                            </button>
                          )}
                          <button
                            type="button"
                            className="btn-icon bordered"
                            onClick={() => {
                              setEditing(cmp);
                              setModalOpen(true);
                            }}
                            aria-label="Edit campaign"
                          >
                            <Pencil size={13} />
                          </button>
                          <button
                            type="button"
                            className="btn-icon bordered"
                            onClick={() => onRequestDelete(cmp)}
                            aria-label="Delete campaign"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <CampaignModal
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
