import { useState } from 'react';
import {
  ArrowUpRight,
  ArrowDownRight,
  Briefcase,
  Users,
  DollarSign,
  TrendingUp,
  Check,
  Phone,
  Mail,
  Calendar,
  Megaphone,
  Award,
  FileText,
  ArrowRight,
  BarChart2,
  Activity,
} from 'lucide-react';
import { RevenueSpendChart } from './Charts';
import {
  formatMoney,
  formatNumber,
  formatShortDate,
  getRelativeTime,
  getTodayIso,
} from '../utils/format';

const ACTIVITY_ICON = {
  call: { icon: Phone, bg: 'var(--blue-soft)', color: 'var(--blue)' },
  email: { icon: Mail, bg: 'var(--amber-soft)', color: 'var(--amber)' },
  meeting: { icon: Calendar, bg: 'var(--sky-soft)', color: 'var(--sky)' },
  campaign: { icon: Megaphone, bg: 'var(--accent-soft)', color: 'var(--accent)' },
  won: { icon: Award, bg: 'var(--emerald-soft)', color: 'var(--emerald)' },
  stage: { icon: ArrowRight, bg: 'var(--slate-soft)', color: 'var(--slate)' },
  note: { icon: FileText, bg: 'var(--bg-subtle)', color: 'var(--ink-secondary)' },
};

export function DashboardView({
  state,
  metrics,
  onNavigate,
  onSelectLead,
  onToggleTask,
}) {
  const [range, setRange] = useState('YTD');
  const [chartMode, setChartMode] = useState('area');
  const currency = state.settings.currency;
  const today = getTodayIso();

  const trendData = state.trends[range] || state.trends.YTD;
  const funnelStages = metrics.stageStats.filter((s) => s.id !== 'lost');
  const maxStageCount = Math.max(1, ...funnelStages.map((s) => s.count));

  const upcomingTasks = state.tasks
    .filter((t) => !t.completed)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 5);

  const topChannels = [...metrics.channelStats]
    .filter((c) => c.leads > 0 || c.spend > 0)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  const kpis = [
    {
      label: 'Active Pipeline',
      value: formatMoney(metrics.pipelineValue, currency, { compact: true }),
      delta: '+18.4%',
      up: true,
      sub: `${metrics.openLeadsCount} open deals`,
      icon: Briefcase,
    },
    {
      label: 'Qualified Leads',
      value: formatNumber(metrics.totalCampaignLeads),
      delta: '+21.2%',
      up: true,
      sub: `${metrics.winRate.toFixed(0)}% close rate`,
      icon: Users,
    },
    {
      label: 'Total Ad Spend',
      value: formatMoney(metrics.totalSpend, currency, { compact: true }),
      delta: '-4.1%',
      up: true,
      sub: `${Math.round((metrics.totalSpend / Math.max(metrics.totalBudget, 1)) * 100)}% of budget`,
      icon: DollarSign,
    },
    {
      label: 'Blended ROAS',
      value: `${metrics.blendedRoas.toFixed(2)}x`,
      delta: '+0.6x',
      up: true,
      sub: `${formatMoney(metrics.avgCpl, currency)} avg CPL`,
      icon: TrendingUp,
    },
  ];

  return (
    <>
      {/* Executive KPI Strip */}
      <section className="kpi-grid" aria-label="Key performance metrics">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="kpi-card">
              <div className="kpi-top">
                <span className="kpi-label">{kpi.label}</span>
                <span className="kpi-icon">
                  <Icon size={15} />
                </span>
              </div>
              <div className="kpi-value tabular">{kpi.value}</div>
              <div className="kpi-foot">
                <span className={`delta ${kpi.up ? 'up' : 'down'}`}>
                  {kpi.up ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                  {kpi.delta}
                </span>
                <span>{kpi.sub}</span>
              </div>
            </div>
          );
        })}
      </section>

      {/* Primary Row: Trend Chart + Funnel Breakdown */}
      <section className="dashboard-grid-main">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Revenue &amp; Ad Spend</h2>
              <p className="card-desc">Attributed agency revenue compared against paid media spend</p>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
              <div className="segmented" role="tablist" aria-label="Time range">
                {['7D', '30D', '90D', 'YTD'].map((r) => (
                  <button
                    key={r}
                    type="button"
                    className={`seg-btn ${range === r ? 'active' : ''}`}
                    onClick={() => setRange(r)}
                  >
                    {r}
                  </button>
                ))}
              </div>
              <div className="segmented" role="tablist" aria-label="Chart display mode">
                <button
                  type="button"
                  className={`seg-btn ${chartMode === 'area' ? 'active' : ''}`}
                  onClick={() => setChartMode('area')}
                  aria-label="Line chart"
                >
                  <Activity size={13} />
                </button>
                <button
                  type="button"
                  className={`seg-btn ${chartMode === 'bar' ? 'active' : ''}`}
                  onClick={() => setChartMode('bar')}
                  aria-label="Bar chart"
                >
                  <BarChart2 size={13} />
                </button>
              </div>
            </div>
          </div>
          <div className="card-body">
            <RevenueSpendChart data={trendData} mode={chartMode} currency={currency} />
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Pipeline Funnel</h2>
              <p className="card-desc">Deals &amp; total value by stage</p>
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => onNavigate('leads')}
            >
              Open board
            </button>
          </div>
          <div className="card-body">
            <div className="funnel-list">
              {funnelStages.map((stage) => {
                const widthPct = Math.max(8, Math.round((stage.count / maxStageCount) * 100));
                return (
                  <div key={stage.id} className="funnel-row">
                    <div className="funnel-meta">
                      <span className="funnel-stage-label">
                        <span
                          className="badge-dot"
                          style={{ background: stage.color, width: 8, height: 8 }}
                        />
                        {stage.label}
                      </span>
                      <span className="funnel-values tabular">
                        <strong>{stage.count}</strong>
                        <span>{formatMoney(stage.value, currency, { compact: true })}</span>
                      </span>
                    </div>
                    <div className="funnel-track">
                      <div
                        className="funnel-bar"
                        style={{ width: `${widthPct}%`, background: stage.color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Secondary Row: Channel Snapshot + Upcoming Tasks */}
      <section className="dashboard-grid-secondary">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Channel Performance</h2>
              <p className="card-desc">Multi-channel spend, leads, CPL, and ROAS snapshot</p>
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => onNavigate('analytics')}
            >
              Full report
            </button>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Channel</th>
                  <th>Spend</th>
                  <th>Leads</th>
                  <th>CPL</th>
                  <th>ROAS</th>
                </tr>
              </thead>
              <tbody>
                {topChannels.map((ch) => (
                  <tr key={ch.id} className="clickable" onClick={() => onNavigate('analytics')}>
                    <td>
                      <div className="cell-primary">
                        <span
                          className="badge-dot"
                          style={{ background: ch.color, width: 8, height: 8 }}
                        />
                        <div>
                          <div className="cell-title">{ch.id}</div>
                          <div className="cell-sub">{ch.badge}</div>
                        </div>
                      </div>
                    </td>
                    <td className="tabular">
                      {ch.spend > 0 ? formatMoney(ch.spend, currency, { compact: true }) : 'Organic'}
                    </td>
                    <td className="tabular" style={{ fontWeight: 600 }}>{formatNumber(ch.leads)}</td>
                    <td className="tabular">
                      {ch.cpl > 0 ? formatMoney(ch.cpl, currency) : '—'}
                    </td>
                    <td>
                      <span className={`badge ${ch.roas >= 4 ? 'badge-success' : 'badge-info'} tabular`}>
                        {ch.roas.toFixed(1)}x
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Upcoming Follow-Ups</h2>
              <p className="card-desc">{metrics.openTasks} open tasks across team</p>
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => onNavigate('tasks')}
            >
              View all
            </button>
          </div>
          <div className="task-list">
            {upcomingTasks.length === 0 ? (
              <div className="empty-state" style={{ padding: '24px 16px' }}>
                <p>All caught up! No pending follow-ups.</p>
              </div>
            ) : (
              upcomingTasks.map((task) => {
                const statusClass =
                  task.dueDate < today
                    ? 'overdue'
                    : task.dueDate === today
                    ? 'today'
                    : 'upcoming';
                const dueLabel =
                  task.dueDate < today
                    ? `Overdue · ${formatShortDate(task.dueDate)}`
                    : task.dueDate === today
                    ? 'Today'
                    : formatShortDate(task.dueDate);
                return (
                  <div key={task.id} className="task-row" style={{ padding: '11px 18px' }}>
                    <div className="task-left">
                      <button
                        type="button"
                        className="task-check"
                        onClick={() => onToggleTask(task.id)}
                        aria-label={`Mark ${task.title} complete`}
                      >
                        {task.completed && <Check size={12} strokeWidth={3} />}
                      </button>
                      <div style={{ minWidth: 0 }}>
                        <div className="task-title">{task.title}</div>
                        <div className="task-meta">
                          <span>{task.linkedEntity}</span>
                          <span>·</span>
                          <span className={`due-text ${statusClass}`}>{dueLabel}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </section>

      {/* Activity Feed */}
      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Recent Activity</h2>
            <p className="card-desc">Latest calls, stage updates, and campaign milestones</p>
          </div>
        </div>
        <div className="card-body">
          <div className="activity-feed">
            {state.activities.slice(0, 6).map((act) => {
              const cfg = ACTIVITY_ICON[act.type] || ACTIVITY_ICON.note;
              const Icon = cfg.icon;
              return (
                <div
                  key={act.id}
                  className="activity-item"
                  style={{ cursor: act.leadId ? 'pointer' : 'default' }}
                  onClick={() => act.leadId && onSelectLead(act.leadId)}
                >
                  <div
                    className="activity-icon"
                    style={{ background: cfg.bg, color: cfg.color }}
                  >
                    <Icon size={14} />
                  </div>
                  <div className="activity-body">
                    <div className="activity-head">
                      <span className="activity-title">{act.title}</span>
                      <span className="activity-time">{getRelativeTime(act.timestamp)}</span>
                    </div>
                    <p className="activity-desc">{act.description}</p>
                    <div className="activity-meta">
                      {act.entity} · Logged by {act.author}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
