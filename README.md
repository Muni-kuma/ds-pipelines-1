This is a template repo for coursework on pipelines

## Digital Marketing CRM (`crm/`)

A full-featured Digital Marketing Agency CRM (**PulseCRM**) built with React, Vite, and Vanilla CSS lives in the [`crm/`](crm/) directory.

### Features
- **Overview Dashboard** — KPI cards (Active Pipeline, Qualified Leads, Total Ad Spend, Blended ROAS), interactive Revenue vs. Ad Spend chart (`7D` / `30D` / `90D` / `YTD`, line/bar toggle), pipeline funnel conversion, channel performance snapshot, upcoming follow-ups, and recent activity feed.
- **Leads & Pipeline** — Drag-and-drop Kanban board and sortable/filterable table view, marketing attribution fields, lead scoring, CSV export, and slide-over detail drawer with activity logging and linked follow-up tasks.
- **Campaigns** — Cards/table view across Google Ads, Meta Ads, LinkedIn Ads, Email, and Organic SEO with budget utilization bars, CTR/CPL/ROAS metrics, pause/resume controls, and create/edit modal.
- **Clients** — Retainer portfolio tracking MRR, tier, renewal dates, health status (`Healthy`, `Onboarding`, `At Risk`), and active channels.
- **Tasks & Follow-Ups** — Quick-add task bar, smart filter tabs (`Open`, `Overdue`, `Today`, `Upcoming`, `Completed`), priority badges, and one-click completion.
- **Attribution & ROI** — Channel comparison chart, ad spend allocation donut chart, monthly revenue vs. spend bar chart, attribution matrix, and CSV report export.
- **Settings & Persistence** — Agency branding, live multi-currency switcher (`USD`, `INR`, `EUR`, `GBP`), team roster, JSON backup export, and automatic `localStorage` persistence.

### Run Locally
```bash
cd crm
npm install
npm run dev
```

### Build & Lint
```bash
cd crm
npm run lint
npm run build
```
