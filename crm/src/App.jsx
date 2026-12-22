import { useState, useEffect, useRef } from 'react';
import { useCrmStore } from './hooks/useCrmStore';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { DashboardView } from './components/DashboardView';
import { LeadsView } from './components/LeadsView';
import { LeadModal } from './components/LeadModal';
import { LeadDrawer } from './components/LeadDrawer';
import { CampaignsView } from './components/CampaignsView';
import { ClientsView } from './components/ClientsView';
import { TasksView } from './components/TasksView';
import { AnalyticsView } from './components/AnalyticsView';
import { SettingsView } from './components/SettingsView';
import { ConfirmModal } from './components/ConfirmModal';
import { ToastStack } from './components/Toast';

export default function App() {
  const store = useCrmStore();
  const { state, metrics } = store;

  const [activeView, setActiveView] = useState('dashboard');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [leadModalOpen, setLeadModalOpen] = useState(false);
  const [editingLead, setEditingLead] = useState(null);
  const [defaultLeadStage, setDefaultLeadStage] = useState('new');
  const [selectedLeadId, setSelectedLeadId] = useState(null);

  const [confirmState, setConfirmState] = useState(null);
  const searchInputRef = useRef(null);

  const selectedLead = selectedLeadId
    ? state.leads.find((l) => l.id === selectedLeadId) || null
    : null;

  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = document.activeElement?.tagName;
      const inInput = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

      if (e.key === '/' && !inInput) {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === 'Escape') {
        if (confirmState) setConfirmState(null);
        else if (leadModalOpen) setLeadModalOpen(false);
        else if (selectedLeadId) setSelectedLeadId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirmState, leadModalOpen, selectedLeadId]);

  const openNewLeadModal = (stage = 'new') => {
    setEditingLead(null);
    setDefaultLeadStage(stage);
    setLeadModalOpen(true);
  };

  const openEditLeadModal = (lead) => {
    setEditingLead(lead);
    setLeadModalOpen(true);
  };

  const requestDeleteLead = (lead) => {
    setConfirmState({
      title: 'Delete Lead',
      message: `Remove ${lead.company} (${lead.name}) and any linked follow-up tasks from your pipeline?`,
      confirmLabel: 'Delete Lead',
      onConfirm: () => {
        store.deleteLead(lead.id);
        setSelectedLeadId(null);
        setConfirmState(null);
      },
    });
  };

  const requestDeleteCampaign = (cmp) => {
    setConfirmState({
      title: 'Delete Campaign',
      message: `Are you sure you want to delete "${cmp.name}"? Its metrics will be removed from channel attribution reports.`,
      confirmLabel: 'Delete Campaign',
      onConfirm: () => {
        store.deleteCampaign(cmp.id);
        setConfirmState(null);
      },
    });
  };

  const requestDeleteClient = (client) => {
    setConfirmState({
      title: 'Remove Client Account',
      message: `Remove ${client.name} from your active retainer portfolio?`,
      confirmLabel: 'Remove Client',
      onConfirm: () => {
        store.deleteClient(client.id);
        setConfirmState(null);
      },
    });
  };

  const requestResetDemo = () => {
    setConfirmState({
      title: 'Reset Demo Data',
      message: 'This replaces all current workspace leads, campaigns, clients, and tasks with the original sample dataset.',
      confirmLabel: 'Reset Workspace',
      onConfirm: () => {
        store.resetDemoData();
        setSelectedLeadId(null);
        setConfirmState(null);
      },
    });
  };

  return (
    <div className="app-shell">
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        metrics={metrics}
        settings={state.settings}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      <div className="main-column">
        <TopBar
          activeView={activeView}
          state={state}
          onOpenMobile={() => setMobileNavOpen(true)}
          onNewLead={() => openNewLeadModal('new')}
          onSelectLead={(id) => {
            setSelectedLeadId(id);
          }}
          onNavigate={setActiveView}
          searchInputRef={searchInputRef}
        />

        <main className="page-content">
          {activeView === 'dashboard' && (
            <DashboardView
              state={state}
              metrics={metrics}
              onNavigate={setActiveView}
              onSelectLead={setSelectedLeadId}
              onToggleTask={store.toggleTask}
            />
          )}

          {activeView === 'leads' && (
            <LeadsView
              leads={state.leads}
              currency={state.settings.currency}
              onSelectLead={setSelectedLeadId}
              onMoveStage={store.moveLeadStage}
              onOpenNewLead={openNewLeadModal}
              onNotify={store.notify}
            />
          )}

          {activeView === 'campaigns' && (
            <CampaignsView
              campaigns={state.campaigns}
              currency={state.settings.currency}
              defaultOwner={state.settings.defaultOwner}
              onCreate={store.createCampaign}
              onUpdate={store.updateCampaign}
              onToggleStatus={store.toggleCampaignStatus}
              onRequestDelete={requestDeleteCampaign}
            />
          )}

          {activeView === 'clients' && (
            <ClientsView
              clients={state.clients}
              currency={state.settings.currency}
              defaultOwner={state.settings.defaultOwner}
              onCreate={store.createClient}
              onUpdate={store.updateClient}
              onRequestDelete={requestDeleteClient}
            />
          )}

          {activeView === 'tasks' && (
            <TasksView
              tasks={state.tasks}
              defaultOwner={state.settings.defaultOwner}
              onCreate={store.createTask}
              onToggle={store.toggleTask}
              onDelete={store.deleteTask}
              onSelectLead={setSelectedLeadId}
            />
          )}

          {activeView === 'analytics' && (
            <AnalyticsView
              state={state}
              metrics={metrics}
              onNotify={store.notify}
            />
          )}

          {activeView === 'settings' && (
            <SettingsView
              state={state}
              onUpdateSettings={store.updateSettings}
              onResetDemo={requestResetDemo}
              onNotify={store.notify}
            />
          )}
        </main>
      </div>

      <LeadModal
        key={editingLead?.id || (leadModalOpen ? `new-${defaultLeadStage}` : 'closed')}
        open={leadModalOpen}
        initialLead={editingLead}
        defaultStage={defaultLeadStage}
        defaultOwner={state.settings.defaultOwner}
        onClose={() => setLeadModalOpen(false)}
        onSave={(data) => {
          if (editingLead) {
            store.updateLead(editingLead.id, data);
          } else {
            const created = store.createLead(data);
            setSelectedLeadId(created.id);
          }
        }}
      />

      <LeadDrawer
        lead={selectedLead}
        activities={state.activities}
        tasks={state.tasks}
        currency={state.settings.currency}
        onClose={() => setSelectedLeadId(null)}
        onEdit={openEditLeadModal}
        onDelete={requestDeleteLead}
        onMoveStage={store.moveLeadStage}
        onLogActivity={store.logLeadActivity}
        onCreateTask={store.createTask}
        onToggleTask={store.toggleTask}
      />

      <ConfirmModal
        open={Boolean(confirmState)}
        title={confirmState?.title || ''}
        message={confirmState?.message || ''}
        confirmLabel={confirmState?.confirmLabel || 'Confirm'}
        onCancel={() => setConfirmState(null)}
        onConfirm={() => confirmState?.onConfirm?.()}
      />

      <ToastStack toasts={store.toasts} />
    </div>
  );
}
