import { useState, useMemo } from 'react';
import {
  Kanban,
  Table2,
  Search,
  Download,
  Plus,
  ArrowUpDown,
  Users,
} from 'lucide-react';
import { PIPELINE_STAGES, CHANNELS } from '../data/seedData';
import {
  formatMoney,
  formatShortDate,
  getInitials,
  getAvatarPalette,
  downloadCsv,
} from '../utils/format';

export function LeadsView({
  leads,
  currency,
  onSelectLead,
  onMoveStage,
  onOpenNewLead,
  onNotify,
}) {
  const [viewMode, setViewMode] = useState('kanban');
  const [query, setQuery] = useState('');
  const [sourceFilter, setSourceFilter] = useState('all');
  const [stageFilter, setStageFilter] = useState('all');
  const [sortBy, setSortBy] = useState({ key: 'value', dir: 'desc' });
  const [draggedId, setDraggedId] = useState(null);
  const [dragOverStage, setDragOverStage] = useState(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return leads
      .filter((l) => {
        if (sourceFilter !== 'all' && l.source !== sourceFilter) return false;
        if (stageFilter !== 'all' && l.stage !== stageFilter) return false;
        if (q) {
          return (
            l.name.toLowerCase().includes(q) ||
            l.company.toLowerCase().includes(q) ||
            l.email.toLowerCase().includes(q) ||
            l.campaign.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => {
        const { key, dir } = sortBy;
        const mult = dir === 'asc' ? 1 : -1;
        if (key === 'value' || key === 'score') return (a[key] - b[key]) * mult;
        return String(a[key] || '').localeCompare(String(b[key] || '')) * mult;
      });
  }, [leads, query, sourceFilter, stageFilter, sortBy]);

  const openFiltered = filtered.filter((l) => l.stage !== 'won' && l.stage !== 'lost');
  const openValue = openFiltered.reduce((s, l) => s + l.value, 0);
  const wonValue = filtered.filter((l) => l.stage === 'won').reduce((s, l) => s + l.value, 0);
  const avgScore = filtered.length
    ? Math.round(filtered.reduce((s, l) => s + l.score, 0) / filtered.length)
    : 0;

  const toggleSort = (key) => {
    setSortBy((prev) =>
      prev.key === key
        ? { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' }
        : { key, dir: key === 'value' || key === 'score' ? 'desc' : 'asc' }
    );
  };

  const handleExport = () => {
    downloadCsv(
      'pulsecrm-leads.csv',
      ['Company', 'Contact', 'Email', 'Phone', 'Stage', 'Value (USD)', 'Source', 'Campaign', 'Owner', 'Score'],
      filtered.map((l) => [
        l.company,
        l.name,
        l.email,
        l.phone,
        PIPELINE_STAGES.find((s) => s.id === l.stage)?.label || l.stage,
        l.value,
        l.source,
        l.campaign,
        l.owner,
        l.score,
      ])
    );
    onNotify(`Exported ${filtered.length} leads to CSV`);
  };

  const getScoreColor = (score) => {
    if (score >= 80) return '#059669';
    if (score >= 60) return '#d97706';
    return '#dc2626';
  };

  return (
    <>
      {/* Summary Strip */}
      <div className="kanban-stats-strip">
        <div className="mini-stat">
          <div>
            <div className="mini-stat-label">Matching Leads</div>
            <div className="mini-stat-val tabular">{filtered.length}</div>
          </div>
          <span className="badge badge-neutral">{openFiltered.length} open</span>
        </div>
        <div className="mini-stat">
          <div>
            <div className="mini-stat-label">Open Pipeline</div>
            <div className="mini-stat-val tabular">
              {formatMoney(openValue, currency, { compact: true })}
            </div>
          </div>
          <span className="badge badge-info">Active</span>
        </div>
        <div className="mini-stat">
          <div>
            <div className="mini-stat-label">Closed Won</div>
            <div className="mini-stat-val tabular">
              {formatMoney(wonValue, currency, { compact: true })}
            </div>
          </div>
          <span className="badge badge-success">Won</span>
        </div>
        <div className="mini-stat">
          <div>
            <div className="mini-stat-label">Avg Lead Score</div>
            <div className="mini-stat-val tabular">{avgScore}/100</div>
          </div>
          <span className="badge badge-accent">Quality</span>
        </div>
      </div>

      {/* Toolbar */}
      <div className="toolbar">
        <div className="toolbar-group">
          <div className="filter-input-wrap">
            <Search size={14} />
            <input
              type="text"
              className="filter-input"
              placeholder="Filter leads, company, campaign..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <select
            className="filter-select"
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            aria-label="Filter by channel source"
          >
            <option value="all">All channels</option>
            {CHANNELS.map((c) => (
              <option key={c.id} value={c.id}>{c.id}</option>
            ))}
          </select>
          {viewMode === 'table' && (
            <select
              className="filter-select"
              value={stageFilter}
              onChange={(e) => setStageFilter(e.target.value)}
              aria-label="Filter by stage"
            >
              <option value="all">All stages</option>
              {PIPELINE_STAGES.map((s) => (
                <option key={s.id} value={s.id}>{s.label}</option>
              ))}
            </select>
          )}
        </div>

        <div className="toolbar-group">
          <div className="segmented">
            <button
              id="leads-kanban-toggle"
              type="button"
              className={`seg-btn ${viewMode === 'kanban' ? 'active' : ''}`}
              onClick={() => setViewMode('kanban')}
            >
              <Kanban size={13} /> Board
            </button>
            <button
              id="leads-table-toggle"
              type="button"
              className={`seg-btn ${viewMode === 'table' ? 'active' : ''}`}
              onClick={() => setViewMode('table')}
            >
              <Table2 size={13} /> Table
            </button>
          </div>
          <button type="button" className="btn btn-secondary" onClick={handleExport}>
            <Download size={14} /> Export CSV
          </button>
          <button type="button" className="btn btn-primary" onClick={() => onOpenNewLead('new')}>
            <Plus size={14} /> Add Lead
          </button>
        </div>
      </div>

      {/* Kanban View */}
      {viewMode === 'kanban' ? (
        <div className="kanban-board" role="region" aria-label="Sales pipeline Kanban board">
          {PIPELINE_STAGES.map((stage) => {
            const stageLeads = filtered.filter((l) => l.stage === stage.id);
            const totalVal = stageLeads.reduce((s, l) => s + l.value, 0);
            const isOver = dragOverStage === stage.id;
            return (
              <div
                key={stage.id}
                className={`kanban-col ${isOver ? 'drag-over' : ''}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  if (dragOverStage !== stage.id) setDragOverStage(stage.id);
                }}
                onDragLeave={() => setDragOverStage(null)}
                onDrop={(e) => {
                  e.preventDefault();
                  const id = e.dataTransfer.getData('text/plain') || draggedId;
                  if (id) onMoveStage(id, stage.id);
                  setDraggedId(null);
                  setDragOverStage(null);
                }}
              >
                <div className="kanban-col-header">
                  <div className="kanban-col-title">
                    <span
                      className="badge-dot"
                      style={{ background: stage.color, width: 8, height: 8 }}
                    />
                    <span>{stage.label}</span>
                    <span className="kanban-col-count">{stageLeads.length}</span>
                  </div>
                  <span className="kanban-col-total tabular">
                    {formatMoney(totalVal, currency, { compact: true })}
                  </span>
                </div>

                <div className="kanban-cards">
                  {stageLeads.length === 0 ? (
                    <div className="kanban-empty">Drop a lead here</div>
                  ) : (
                    stageLeads.map((lead) => {
                      const palette = getAvatarPalette(lead.owner);
                      const chMeta = CHANNELS.find((c) => c.id === lead.source);
                      return (
                        <article
                          key={lead.id}
                          draggable
                          className={`lead-card ${draggedId === lead.id ? 'dragging' : ''}`}
                          onDragStart={(e) => {
                            setDraggedId(lead.id);
                            e.dataTransfer.setData('text/plain', lead.id);
                          }}
                          onDragEnd={() => {
                            setDraggedId(null);
                            setDragOverStage(null);
                          }}
                          onClick={() => onSelectLead(lead.id)}
                        >
                          <div className="lead-card-top">
                            <div style={{ minWidth: 0 }}>
                              <div className="lead-card-company">{lead.company}</div>
                              <div className="lead-card-name">{lead.name}</div>
                            </div>
                            <span className="lead-card-value tabular">
                              {formatMoney(lead.value, currency, { compact: true })}
                            </span>
                          </div>

                          <div className="lead-card-tags">
                            <span
                              className="badge"
                              style={{
                                background: chMeta?.softBg || 'var(--bg-subtle)',
                                color: chMeta?.color || 'var(--ink-secondary)',
                                fontSize: 10.5,
                              }}
                            >
                              {lead.source}
                            </span>
                            {lead.tags.slice(0, 1).map((tag) => (
                              <span key={tag} className="tag-chip">{tag}</span>
                            ))}
                          </div>

                          <div className="lead-card-footer">
                            <span className="score-pill tabular" title="Lead fit score">
                              <span className="score-bar">
                                <span
                                  className="score-bar-fill"
                                  style={{
                                    width: `${lead.score}%`,
                                    background: getScoreColor(lead.score),
                                  }}
                                />
                              </span>
                              {lead.score}
                            </span>
                            <span
                              className="avatar avatar-sm"
                              style={{ background: palette.bg, color: palette.text }}
                              title={`Owner: ${lead.owner}`}
                            >
                              {getInitials(lead.owner)}
                            </span>
                          </div>
                        </article>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Table View */
        <div className="card">
          {filtered.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <Users size={20} />
              </div>
              <h3>No leads match these filters</h3>
              <p>Try clearing your search or channel filter, or capture a new lead.</p>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => onOpenNewLead('new')}>
                <Plus size={14} /> Add Lead
              </button>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th className="sortable" onClick={() => toggleSort('company')}>
                      <span className="th-inner">Lead / Company <ArrowUpDown size={12} /></span>
                    </th>
                    <th className="sortable" onClick={() => toggleSort('stage')}>
                      <span className="th-inner">Stage <ArrowUpDown size={12} /></span>
                    </th>
                    <th className="sortable" onClick={() => toggleSort('value')}>
                      <span className="th-inner">Deal Value <ArrowUpDown size={12} /></span>
                    </th>
                    <th>Source &amp; Campaign</th>
                    <th className="sortable" onClick={() => toggleSort('score')}>
                      <span className="th-inner">Score <ArrowUpDown size={12} /></span>
                    </th>
                    <th>Owner</th>
                    <th>Last Touch</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((lead) => {
                    const stage = PIPELINE_STAGES.find((s) => s.id === lead.stage);
                    const palette = getAvatarPalette(lead.company);
                    return (
                      <tr key={lead.id} className="clickable" onClick={() => onSelectLead(lead.id)}>
                        <td>
                          <div className="cell-primary">
                            <span
                              className="avatar avatar-sm"
                              style={{ background: palette.bg, color: palette.text }}
                            >
                              {getInitials(lead.company)}
                            </span>
                            <div>
                              <div className="cell-title">{lead.company}</div>
                              <div className="cell-sub">{lead.name} · {lead.email}</div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span
                            className="badge"
                            style={{
                              background: stage?.softBg,
                              color: stage?.color,
                            }}
                          >
                            <span className="badge-dot" style={{ background: stage?.color }} />
                            {stage?.shortLabel}
                          </span>
                        </td>
                        <td className="tabular" style={{ fontWeight: 700 }}>
                          {formatMoney(lead.value, currency)}
                        </td>
                        <td>
                          <div className="cell-title" style={{ fontWeight: 500 }}>{lead.source}</div>
                          <div className="cell-sub">{lead.campaign}</div>
                        </td>
                        <td>
                          <span className="score-pill tabular">
                            <span className="score-bar">
                              <span
                                className="score-bar-fill"
                                style={{
                                  width: `${lead.score}%`,
                                  background: getScoreColor(lead.score),
                                }}
                              />
                            </span>
                            {lead.score}
                          </span>
                        </td>
                        <td style={{ color: 'var(--ink-secondary)' }}>{lead.owner}</td>
                        <td style={{ color: 'var(--ink-muted)' }}>{formatShortDate(lead.lastContacted)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </>
  );
}
