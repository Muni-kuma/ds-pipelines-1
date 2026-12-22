import { useState, useRef, useEffect } from 'react';
import { Menu, Plus, Search } from 'lucide-react';
import { formatMoney } from '../utils/format';

const VIEW_META = {
  dashboard: { title: 'Overview', subtitle: 'Pipeline health, campaign ROAS, and daily priorities' },
  leads: { title: 'Leads & Pipeline', subtitle: 'Drag deals across stages or manage in table view' },
  campaigns: { title: 'Campaigns', subtitle: 'Multi-channel budgets, spend utilization, and CPL' },
  clients: { title: 'Clients', subtitle: 'Active agency retainers, health status, and renewals' },
  tasks: { title: 'Tasks & Follow-Ups', subtitle: 'Stay ahead of client calls, audits, and proposals' },
  analytics: { title: 'Attribution & ROI', subtitle: 'Compare revenue, spend, and conversion efficiency by channel' },
  settings: { title: 'Settings', subtitle: 'Workspace currency, agency profile, and data exports' },
};

export function TopBar({
  activeView,
  state,
  onOpenMobile,
  onNewLead,
  onSelectLead,
  onNavigate,
  searchInputRef,
}) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    const onDocClick = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const meta = VIEW_META[activeView] || VIEW_META.dashboard;
  const trimmed = query.trim().toLowerCase();

  const matchingLeads = trimmed
    ? state.leads.filter(
        (l) =>
          l.name.toLowerCase().includes(trimmed) ||
          l.company.toLowerCase().includes(trimmed) ||
          l.source.toLowerCase().includes(trimmed)
      ).slice(0, 4)
    : [];

  const matchingCampaigns = trimmed
    ? state.campaigns.filter(
        (c) =>
          c.name.toLowerCase().includes(trimmed) ||
          c.channel.toLowerCase().includes(trimmed)
      ).slice(0, 3)
    : [];

  const matchingClients = trimmed
    ? state.clients.filter(
        (c) =>
          c.name.toLowerCase().includes(trimmed) ||
          c.industry.toLowerCase().includes(trimmed)
      ).slice(0, 3)
    : [];

  const hasResults =
    matchingLeads.length > 0 || matchingCampaigns.length > 0 || matchingClients.length > 0;

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onOpenMobile}
          aria-label="Open navigation menu"
        >
          <Menu size={18} />
        </button>
        <div className="topbar-title-group">
          <h1 className="topbar-title">{meta.title}</h1>
          <p className="topbar-subtitle">{meta.subtitle}</p>
        </div>
      </div>

      <div className="topbar-right">
        <div className="global-search" ref={wrapRef}>
          <div className="search-input-wrap">
            <Search size={15} className="search-icon" />
            <input
              ref={searchInputRef}
              id="global-search-input"
              type="text"
              className="search-input"
              placeholder="Search leads, campaigns, clients..."
              value={query}
              onFocus={() => setOpen(true)}
              onChange={(e) => {
                setQuery(e.target.value);
                setOpen(true);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  setOpen(false);
                  e.currentTarget.blur();
                }
              }}
            />
            {!query && <span className="search-kbd">/</span>}
          </div>

          {open && trimmed && (
            <div className="search-dropdown">
              {!hasResults ? (
                <div className="search-empty">No matches for &ldquo;{query}&rdquo;</div>
              ) : (
                <>
                  {matchingLeads.length > 0 && (
                    <>
                      <div className="search-group-label">Leads</div>
                      {matchingLeads.map((lead) => (
                        <button
                          key={lead.id}
                          type="button"
                          className="search-result"
                          onClick={() => {
                            onSelectLead(lead.id);
                            setQuery('');
                            setOpen(false);
                          }}
                        >
                          <div className="search-result-main">
                            <div className="search-result-title">{lead.company}</div>
                            <div className="search-result-meta">{lead.name} · {lead.source}</div>
                          </div>
                          <span className="tabular" style={{ fontSize: 12, fontWeight: 600 }}>
                            {formatMoney(lead.value, state.settings.currency, { compact: true })}
                          </span>
                        </button>
                      ))}
                    </>
                  )}

                  {matchingCampaigns.length > 0 && (
                    <>
                      <div className="search-group-label">Campaigns</div>
                      {matchingCampaigns.map((cmp) => (
                        <button
                          key={cmp.id}
                          type="button"
                          className="search-result"
                          onClick={() => {
                            onNavigate('campaigns');
                            setQuery('');
                            setOpen(false);
                          }}
                        >
                          <div className="search-result-main">
                            <div className="search-result-title">{cmp.name}</div>
                            <div className="search-result-meta">{cmp.channel} · {cmp.status}</div>
                          </div>
                          <span className="tag-chip">{cmp.leads} leads</span>
                        </button>
                      ))}
                    </>
                  )}

                  {matchingClients.length > 0 && (
                    <>
                      <div className="search-group-label">Clients</div>
                      {matchingClients.map((cl) => (
                        <button
                          key={cl.id}
                          type="button"
                          className="search-result"
                          onClick={() => {
                            onNavigate('clients');
                            setQuery('');
                            setOpen(false);
                          }}
                        >
                          <div className="search-result-main">
                            <div className="search-result-title">{cl.name}</div>
                            <div className="search-result-meta">{cl.industry} · {cl.tier}</div>
                          </div>
                          <span className="tabular" style={{ fontSize: 12, fontWeight: 600 }}>
                            {formatMoney(cl.retainer, state.settings.currency, { compact: true })}/mo
                          </span>
                        </button>
                      ))}
                    </>
                  )}
                </>
              )}
            </div>
          )}
        </div>

        <button id="topbar-new-lead-btn" type="button" className="btn btn-primary" onClick={onNewLead}>
          <Plus size={16} />
          <span>New Lead</span>
        </button>
      </div>
    </header>
  );
}
