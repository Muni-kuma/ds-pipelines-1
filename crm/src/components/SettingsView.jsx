import { useState } from 'react';
import { Download, RotateCcw, Save } from 'lucide-react';
import { CURRENCIES, downloadJson, getInitials, getAvatarPalette } from '../utils/format';
import { TEAM_MEMBERS } from '../data/seedData';

export function SettingsView({ state, onUpdateSettings, onResetDemo, onNotify }) {
  const [form, setForm] = useState(state.settings);

  const handleSave = (e) => {
    e.preventDefault();
    onUpdateSettings({
      ...form,
      monthlyTarget: Number(form.monthlyTarget) || 100000,
    });
  };

  const handleExportAll = () => {
    downloadJson('pulsecrm-workspace-backup.json', state);
    onNotify('Full workspace JSON backup downloaded');
  };

  return (
    <div className="two-col-grid" style={{ alignItems: 'start' }}>
      <form className="card" onSubmit={handleSave}>
        <div className="card-header">
          <div>
            <h2 className="card-title">Workspace Profile</h2>
            <p className="card-desc">Customize agency branding, currency, and monthly revenue target</p>
          </div>
        </div>
        <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <label className="form-field">
            <span className="form-label">Agency / Brand Name</span>
            <input
              type="text"
              className="form-input"
              value={form.agencyName}
              onChange={(e) => setForm({ ...form, agencyName: e.target.value })}
            />
          </label>
          <label className="form-field">
            <span className="form-label">Tagline</span>
            <input
              type="text"
              className="form-input"
              value={form.workspaceTagline}
              onChange={(e) => setForm({ ...form, workspaceTagline: e.target.value })}
            />
          </label>
          <label className="form-field">
            <span className="form-label">Display Currency</span>
            <select
              className="form-select"
              value={form.currency}
              onChange={(e) => {
                const nextCurrency = e.target.value;
                setForm({ ...form, currency: nextCurrency });
                onUpdateSettings({ currency: nextCurrency });
              }}
            >
              {Object.values(CURRENCIES).map((c) => (
                <option key={c.code} value={c.code}>{c.label}</option>
              ))}
            </select>
          </label>
          <label className="form-field">
            <span className="form-label">Monthly Revenue Target (USD base)</span>
            <input
              type="number"
              min="1000"
              step="1000"
              className="form-input tabular"
              value={form.monthlyTarget}
              onChange={(e) => setForm({ ...form, monthlyTarget: e.target.value })}
            />
          </label>
          <label className="form-field">
            <span className="form-label">Default Lead Owner</span>
            <select
              className="form-select"
              value={form.defaultOwner}
              onChange={(e) => setForm({ ...form, defaultOwner: e.target.value })}
            >
              {TEAM_MEMBERS.map((m) => (
                <option key={m.id} value={m.name}>{m.name}</option>
              ))}
            </select>
          </label>
          <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 6 }}>
            <button type="submit" className="btn btn-primary">
              <Save size={14} /> Save Preferences
            </button>
          </div>
        </div>
      </form>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Team Roster</h2>
              <p className="card-desc">Current strategists and account owners</p>
            </div>
          </div>
          <div className="card-body">
            {TEAM_MEMBERS.map((member) => {
              const palette = getAvatarPalette(member.name);
              return (
                <div key={member.id} className="settings-row">
                  <div className="cell-primary">
                    <span
                      className="avatar"
                      style={{ background: palette.bg, color: palette.text }}
                    >
                      {getInitials(member.name)}
                    </span>
                    <div>
                      <div className="cell-title">{member.name}</div>
                      <div className="cell-sub">{member.role} · {member.email}</div>
                    </div>
                  </div>
                  <span className="badge badge-neutral tabular">{member.capacity}% load</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Data &amp; Backup</h2>
              <p className="card-desc">All changes persist automatically in browser storage</p>
            </div>
          </div>
          <div className="card-body">
            <div className="settings-row">
              <div>
                <div className="cell-title">Export Workspace JSON</div>
                <div className="cell-sub">Download leads, campaigns, clients, tasks, and activities</div>
              </div>
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleExportAll}>
                <Download size={13} /> Export
              </button>
            </div>
            <div className="settings-row">
              <div>
                <div className="cell-title">Reset Demo Data</div>
                <div className="cell-sub">Restore original digital marketing sample dataset</div>
              </div>
              <button type="button" className="btn btn-danger btn-sm" onClick={onResetDemo}>
                <RotateCcw size={13} /> Reset
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
