import { useState } from 'react';
import { X } from 'lucide-react';
import { CHANNELS, PIPELINE_STAGES, TEAM_MEMBERS } from '../data/seedData';

export function LeadModal({ open, initialLead, defaultStage = 'new', defaultOwner, onClose, onSave }) {
  if (!open) return null;

  const seed = initialLead
    ? {
        name: initialLead.name || '',
        company: initialLead.company || '',
        email: initialLead.email || '',
        phone: initialLead.phone || '',
        value: String(initialLead.value ?? ''),
        stage: initialLead.stage || 'new',
        source: initialLead.source || 'Google Ads',
        campaign: initialLead.campaign || '',
        owner: initialLead.owner || defaultOwner || TEAM_MEMBERS[0].name,
        score: initialLead.score ?? 70,
        tags: (initialLead.tags || []).join(', '),
        notes: initialLead.notes || '',
      }
    : {
        name: '',
        company: '',
        email: '',
        phone: '',
        value: '',
        stage: defaultStage,
        source: 'Google Ads',
        campaign: '',
        owner: defaultOwner || TEAM_MEMBERS[0].name,
        score: 75,
        tags: '',
        notes: '',
      };

  return (
    <LeadModalInner
      isEdit={Boolean(initialLead)}
      seed={seed}
      onClose={onClose}
      onSave={onSave}
    />
  );
}

function LeadModalInner({ isEdit, seed, onClose, onSave }) {
  const [form, setForm] = useState(seed);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.company.trim() || !form.name.trim()) {
      setError('Please enter both a contact name and company name.');
      return;
    }
    onSave(form);
    onClose();
  };

  return (
    <div className="backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="lead-modal-title">
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2 id="lead-modal-title" className="modal-title">
              {isEdit ? 'Edit Lead' : 'Create New Lead'}
            </h2>
            <p className="card-desc">Capture contact details, deal size, and marketing attribution</p>
          </div>
          <button type="button" className="btn-icon" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
          <div className="modal-body">
            {error && (
              <div
                style={{
                  background: 'var(--red-soft)',
                  color: 'var(--red)',
                  padding: '9px 12px',
                  borderRadius: 8,
                  fontSize: 12.5,
                  fontWeight: 500,
                }}
              >
                {error}
              </div>
            )}

            <div className="form-grid">
              <label className="form-field">
                <span className="form-label">Company Name *</span>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Acme SaaS"
                  value={form.company}
                  onChange={(e) => setForm({ ...form, company: e.target.value })}
                />
              </label>
              <label className="form-field">
                <span className="form-label">Contact Person *</span>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Aarav Sharma"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </label>
              <label className="form-field">
                <span className="form-label">Work Email</span>
                <input
                  type="email"
                  className="form-input"
                  placeholder="name@company.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </label>
              <label className="form-field">
                <span className="form-label">Phone</span>
                <input
                  type="text"
                  className="form-input"
                  placeholder="+1 (555) 000-0000"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </label>
              <label className="form-field">
                <span className="form-label">Deal Value (USD base)</span>
                <input
                  type="number"
                  min="0"
                  step="100"
                  className="form-input tabular"
                  placeholder="25000"
                  value={form.value}
                  onChange={(e) => setForm({ ...form, value: e.target.value })}
                />
              </label>
              <label className="form-field">
                <span className="form-label">Pipeline Stage</span>
                <select
                  className="form-select"
                  value={form.stage}
                  onChange={(e) => setForm({ ...form, stage: e.target.value })}
                >
                  {PIPELINE_STAGES.map((s) => (
                    <option key={s.id} value={s.id}>{s.label}</option>
                  ))}
                </select>
              </label>
              <label className="form-field">
                <span className="form-label">Acquisition Channel</span>
                <select
                  className="form-select"
                  value={form.source}
                  onChange={(e) => setForm({ ...form, source: e.target.value })}
                >
                  {CHANNELS.map((c) => (
                    <option key={c.id} value={c.id}>{c.id}</option>
                  ))}
                </select>
              </label>
              <label className="form-field">
                <span className="form-label">Campaign Attribution</span>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Q4 Search Burst"
                  value={form.campaign}
                  onChange={(e) => setForm({ ...form, campaign: e.target.value })}
                />
              </label>
              <label className="form-field">
                <span className="form-label">Assigned Owner</span>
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
              <label className="form-field">
                <span className="form-label">Lead Fit Score ({form.score}/100)</span>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={form.score}
                  onChange={(e) => setForm({ ...form, score: Number(e.target.value) })}
                  style={{ accentColor: 'var(--accent)', marginTop: 8 }}
                />
              </label>
              <label className="form-field full">
                <span className="form-label">Tags (comma separated)</span>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Retainer, Paid Search, Enterprise"
                  value={form.tags}
                  onChange={(e) => setForm({ ...form, tags: e.target.value })}
                />
              </label>
              <label className="form-field full">
                <span className="form-label">Discovery Notes</span>
                <textarea
                  className="form-textarea"
                  placeholder="Budget expectations, goals, timeline..."
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                />
              </label>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {isEdit ? 'Save Changes' : 'Create Lead'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
