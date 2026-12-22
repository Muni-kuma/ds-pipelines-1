import {
  LayoutDashboard,
  Kanban,
  Megaphone,
  Building2,
  CheckSquare,
  BarChart3,
  Settings,
  TrendingUp,
  X,
} from 'lucide-react';
import { formatMoney } from '../utils/format';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Overview', icon: LayoutDashboard, section: 'Workspace' },
  { id: 'leads', label: 'Leads & Pipeline', icon: Kanban, section: 'Workspace', badgeKey: 'openLeadsCount' },
  { id: 'campaigns', label: 'Campaigns', icon: Megaphone, section: 'Workspace', badgeKey: 'activeCampaigns' },
  { id: 'clients', label: 'Clients', icon: Building2, section: 'Workspace' },
  { id: 'tasks', label: 'Tasks', icon: CheckSquare, section: 'Workspace', badgeKey: 'overdueTasks', alert: true },
  { id: 'analytics', label: 'Attribution', icon: BarChart3, section: 'Insights' },
  { id: 'settings', label: 'Settings', icon: Settings, section: 'Insights' },
];

export function Sidebar({
  activeView,
  onSelectView,
  metrics,
  settings,
  mobileOpen,
  onCloseMobile,
}) {
  const target = Math.max(settings.monthlyTarget || 1, 1);
  const progress = Math.min(100, Math.round(((metrics.wonRevenue + metrics.monthlyRetainer) / target) * 100));

  const workspaceItems = NAV_ITEMS.filter((i) => i.section === 'Workspace');
  const insightItems = NAV_ITEMS.filter((i) => i.section === 'Insights');

  const renderItem = (item) => {
    const Icon = item.icon;
    const badgeVal = item.badgeKey ? metrics[item.badgeKey] : 0;
    return (
      <button
        key={item.id}
        id={`nav-${item.id}`}
        type="button"
        className={`nav-item ${activeView === item.id ? 'active' : ''}`}
        onClick={() => {
          onSelectView(item.id);
          onCloseMobile();
        }}
      >
        <span className="nav-item-left">
          <Icon size={17} strokeWidth={2} />
          <span>{item.label}</span>
        </span>
        {badgeVal > 0 && (
          <span className={`nav-badge ${item.alert ? 'alert' : ''}`}>
            {badgeVal}
          </span>
        )}
      </button>
    );
  };

  return (
    <>
      <div
        className={`sidebar-overlay ${mobileOpen ? 'open' : ''}`}
        onClick={onCloseMobile}
        aria-hidden="true"
      />
      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`} aria-label="Primary navigation">
        <div className="sidebar-header">
          <div className="brand">
            <div className="brand-mark">
              <TrendingUp size={18} strokeWidth={2.3} />
            </div>
            <div className="brand-text">
              <span className="brand-name">{settings.agencyName}</span>
              <span className="brand-sub">{settings.workspaceTagline}</span>
            </div>
          </div>
          <button
            type="button"
            className="sidebar-close"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-label">Workspace</div>
          {workspaceItems.map(renderItem)}
          <div className="nav-section-label" style={{ marginTop: 12 }}>Insights</div>
          {insightItems.map(renderItem)}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-target-card">
            <div className="target-row">
              <span>Monthly revenue goal</span>
              <strong className="tabular">{progress}%</strong>
            </div>
            <div className="target-value tabular">
              {formatMoney(metrics.wonRevenue + metrics.monthlyRetainer, settings.currency, { compact: true })}
              <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--ink-muted)', marginLeft: 5 }}>
                / {formatMoney(target, settings.currency, { compact: true })}
              </span>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${progress}%` }} />
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
