import { useState } from 'react';
import { Download } from 'lucide-react';
import { DonutChart, RevenueSpendChart } from './Charts';
import { formatMoney, formatNumber, formatPercent, downloadCsv } from '../utils/format';

export function AnalyticsView({ state, metrics, onNotify }) {
  const [barMetric, setBarMetric] = useState('revenue');
  const currency = state.settings.currency;

  const activeChannels = metrics.channelStats.filter((c) => c.spend > 0 || c.revenue > 0 || c.leads > 0);
  const maxMetricVal = Math.max(
    1,
    ...activeChannels.map((c) => Number(c[barMetric] || 0))
  );

  const donutSegments = metrics.channelStats
    .filter((c) => c.spend > 0)
    .map((c) => ({
      label: c.id,
      value: c.spend,
      color: c.color,
      formatted: formatMoney(c.spend, currency, { compact: true }),
    }));

  const formatMetricVal = (channel) => {
    if (barMetric === 'revenue' || barMetric === 'spend') {
      return formatMoney(channel[barMetric], currency, { compact: true });
    }
    if (barMetric === 'roas') return `${channel.roas.toFixed(1)}x`;
    return `${formatNumber(channel.leads)} leads`;
  };

  const handleExportReport = () => {
    downloadCsv(
      'pulsecrm-channel-attribution.csv',
      ['Channel', 'Category', 'Campaigns', 'Spend (USD)', 'Leads', 'Conversions', 'CVR %', 'CPL (USD)', 'Revenue (USD)', 'ROAS'],
      activeChannels.map((c) => [
        c.id,
        c.badge,
        c.campaignCount,
        c.spend,
        c.leads,
        c.conversions,
        c.cvr.toFixed(1),
        c.cpl.toFixed(0),
        c.revenue,
        c.roas.toFixed(2),
      ])
    );
    onNotify('Attribution report exported to CSV');
  };

  return (
    <>
      <div className="kanban-stats-strip">
        <div className="mini-stat">
          <div>
            <div className="mini-stat-label">Attributed Revenue</div>
            <div className="mini-stat-val tabular">
              {formatMoney(metrics.totalCampaignRevenue, currency, { compact: true })}
            </div>
          </div>
          <span className="badge badge-success">Total</span>
        </div>
        <div className="mini-stat">
          <div>
            <div className="mini-stat-label">Blended ROAS</div>
            <div className="mini-stat-val tabular">{metrics.blendedRoas.toFixed(2)}x</div>
          </div>
          <span className="badge badge-accent">Efficiency</span>
        </div>
        <div className="mini-stat">
          <div>
            <div className="mini-stat-label">Avg Cost Per Lead</div>
            <div className="mini-stat-val tabular">{formatMoney(metrics.avgCpl, currency)}</div>
          </div>
          <span className="badge badge-info">CPL</span>
        </div>
        <div className="mini-stat">
          <div>
            <div className="mini-stat-label">Close Win Rate</div>
            <div className="mini-stat-val tabular">{formatPercent(metrics.winRate)}</div>
          </div>
          <span className="badge badge-neutral">{metrics.wonLeadsCount} won</span>
        </div>
      </div>

      <div className="two-col-grid">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Channel Comparison</h2>
              <p className="card-desc">Switch metrics to compare acquisition efficiency</p>
            </div>
            <div className="segmented">
              {[
                { id: 'revenue', label: 'Revenue' },
                { id: 'leads', label: 'Leads' },
                { id: 'spend', label: 'Spend' },
                { id: 'roas', label: 'ROAS' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className={`seg-btn ${barMetric === m.id ? 'active' : ''}`}
                  onClick={() => setBarMetric(m.id)}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
          <div className="card-body">
            <div className="funnel-list">
              {[...activeChannels]
                .sort((a, b) => b[barMetric] - a[barMetric])
                .map((ch) => (
                  <div key={ch.id} className="funnel-row">
                    <div className="funnel-meta">
                      <span className="funnel-stage-label">
                        <span className="badge-dot" style={{ background: ch.color, width: 8, height: 8 }} />
                        {ch.id}
                      </span>
                      <span className="funnel-values tabular">
                        <strong>{formatMetricVal(ch)}</strong>
                      </span>
                    </div>
                    <div className="funnel-track">
                      <div
                        className="funnel-bar"
                        style={{
                          width: `${Math.max(6, Math.round((ch[barMetric] / maxMetricVal) * 100))}%`,
                          background: ch.color,
                        }}
                      />
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Ad Spend Allocation</h2>
              <p className="card-desc">Distribution across paid &amp; content channels</p>
            </div>
          </div>
          <div className="card-body">
            <DonutChart
              segments={donutSegments}
              centerLabel="Total Spend"
              centerValue={formatMoney(metrics.totalSpend, currency, { compact: true })}
            />
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Monthly Revenue vs. Spend</h2>
            <p className="card-desc">6-month agency growth trajectory</p>
          </div>
        </div>
        <div className="card-body">
          <RevenueSpendChart data={state.trends.YTD} mode="bar" currency={currency} />
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Channel Attribution Matrix</h2>
            <p className="card-desc">Full funnel performance breakdown from impression to revenue</p>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleExportReport}>
            <Download size={13} /> Export CSV
          </button>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Channel</th>
                <th>Campaigns</th>
                <th>Spend</th>
                <th>Leads</th>
                <th>Conversions</th>
                <th>CVR</th>
                <th>CPL</th>
                <th>Revenue</th>
                <th>ROAS</th>
              </tr>
            </thead>
            <tbody>
              {activeChannels.map((ch) => (
                <tr key={ch.id}>
                  <td>
                    <div className="cell-primary">
                      <span className="badge-dot" style={{ background: ch.color, width: 8, height: 8 }} />
                      <div>
                        <div className="cell-title">{ch.id}</div>
                        <div className="cell-sub">{ch.badge}</div>
                      </div>
                    </div>
                  </td>
                  <td className="tabular">{ch.campaignCount}</td>
                  <td className="tabular">{ch.spend > 0 ? formatMoney(ch.spend, currency) : 'Organic'}</td>
                  <td className="tabular" style={{ fontWeight: 600 }}>{formatNumber(ch.leads)}</td>
                  <td className="tabular">{formatNumber(ch.conversions)}</td>
                  <td className="tabular">{formatPercent(ch.cvr)}</td>
                  <td className="tabular">{ch.cpl > 0 ? formatMoney(ch.cpl, currency) : '—'}</td>
                  <td className="tabular" style={{ fontWeight: 700 }}>{formatMoney(ch.revenue, currency)}</td>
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
    </>
  );
}
