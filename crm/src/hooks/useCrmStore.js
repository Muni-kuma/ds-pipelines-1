import { useState, useEffect, useMemo, useCallback } from 'react';
import { createSeedData, PIPELINE_STAGES, CHANNELS } from '../data/seedData';
import { getTodayIso, uid } from '../utils/format';

const STORAGE_KEY = 'pulsecrm_state_v1';

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.leads) && Array.isArray(parsed.campaigns)) {
        return parsed;
      }
    }
  } catch {
    // Fall back to fresh seed data if storage is unavailable or corrupted
  }
  return createSeedData();
}

export function useCrmStore() {
  const [state, setState] = useState(loadInitialState);
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  const notify = useCallback((message, tone = 'success') => {
    const id = uid('tst');
    setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const addActivity = useCallback((draft) => {
    setState((prev) => ({
      ...prev,
      activities: [
        {
          id: uid('ac'),
          timestamp: new Date().toISOString(),
          author: prev.settings.defaultOwner,
          ...draft,
        },
        ...prev.activities,
      ].slice(0, 60),
    }));
  }, []);

  // ==================== LEADS ====================
  const createLead = useCallback(
    (leadData) => {
      const newLead = {
        id: uid('ld'),
        name: leadData.name.trim(),
        company: leadData.company.trim(),
        email: leadData.email.trim(),
        phone: (leadData.phone || '').trim(),
        value: Number(leadData.value) || 0,
        stage: leadData.stage || 'new',
        source: leadData.source || 'Google Ads',
        campaign: (leadData.campaign || 'Direct Inquiry').trim(),
        owner: leadData.owner || state.settings.defaultOwner,
        score: Math.max(0, Math.min(100, Number(leadData.score) || 65)),
        tags: Array.isArray(leadData.tags)
          ? leadData.tags
          : String(leadData.tags || '')
              .split(',')
              .map((t) => t.trim())
              .filter(Boolean),
        notes: (leadData.notes || '').trim(),
        createdAt: getTodayIso(),
        lastContacted: getTodayIso(),
      };
      setState((prev) => ({
        ...prev,
        leads: [newLead, ...prev.leads],
        activities: [
          {
            id: uid('ac'),
            type: 'note',
            title: 'New lead captured',
            description: `${newLead.name} (${newLead.company}) added via ${newLead.source}.`,
            entity: newLead.company,
            leadId: newLead.id,
            author: newLead.owner,
            timestamp: new Date().toISOString(),
          },
          ...prev.activities,
        ].slice(0, 60),
      }));
      notify(`Lead added: ${newLead.company}`);
      return newLead;
    },
    [state.settings.defaultOwner, notify]
  );

  const updateLead = useCallback(
    (id, updates) => {
      setState((prev) => ({
        ...prev,
        leads: prev.leads.map((l) => {
          if (l.id !== id) return l;
          const nextTags =
            updates.tags === undefined
              ? l.tags
              : Array.isArray(updates.tags)
              ? updates.tags
              : String(updates.tags || '')
                  .split(',')
                  .map((t) => t.trim())
                  .filter(Boolean);
          return {
            ...l,
            ...updates,
            value: updates.value !== undefined ? Number(updates.value) || 0 : l.value,
            score:
              updates.score !== undefined
                ? Math.max(0, Math.min(100, Number(updates.score) || 0))
                : l.score,
            tags: nextTags,
          };
        }),
      }));
      notify('Lead updated');
    },
    [notify]
  );

  const moveLeadStage = useCallback(
    (id, nextStage) => {
      const stageMeta = PIPELINE_STAGES.find((s) => s.id === nextStage);
      setState((prev) => {
        const target = prev.leads.find((l) => l.id === id);
        if (!target || target.stage === nextStage) return prev;
        return {
          ...prev,
          leads: prev.leads.map((l) =>
            l.id === id ? { ...l, stage: nextStage, lastContacted: getTodayIso() } : l
          ),
          activities: [
            {
              id: uid('ac'),
              type: nextStage === 'won' ? 'won' : 'stage',
              title:
                nextStage === 'won'
                  ? 'Deal closed won'
                  : `Moved to ${stageMeta?.label || nextStage}`,
              description: `${target.company} moved from ${
                PIPELINE_STAGES.find((s) => s.id === target.stage)?.shortLabel || target.stage
              } to ${stageMeta?.shortLabel || nextStage}.`,
              entity: target.company,
              leadId: target.id,
              author: prev.settings.defaultOwner,
              timestamp: new Date().toISOString(),
            },
            ...prev.activities,
          ].slice(0, 60),
        };
      });
      if (stageMeta) {
        notify(`Moved to ${stageMeta.label}`);
      }
    },
    [notify]
  );

  const deleteLead = useCallback(
    (id) => {
      setState((prev) => {
        const target = prev.leads.find((l) => l.id === id);
        return {
          ...prev,
          leads: prev.leads.filter((l) => l.id !== id),
          tasks: prev.tasks.filter((t) => t.linkedLeadId !== id),
          activities: target
            ? prev.activities.filter((a) => a.leadId !== id)
            : prev.activities,
        };
      });
      notify('Lead deleted', 'warning');
    },
    [notify]
  );

  const logLeadActivity = useCallback(
    (leadId, { type, title, description }) => {
      const lead = state.leads.find((l) => l.id === leadId);
      if (!lead) return;
      setState((prev) => ({
        ...prev,
        leads: prev.leads.map((l) =>
          l.id === leadId ? { ...l, lastContacted: getTodayIso() } : l
        ),
        activities: [
          {
            id: uid('ac'),
            type: type || 'note',
            title: title.trim() || `${type} logged`,
            description: description.trim(),
            entity: lead.company,
            leadId,
            author: prev.settings.defaultOwner,
            timestamp: new Date().toISOString(),
          },
          ...prev.activities,
        ].slice(0, 60),
      }));
      notify('Activity logged');
    },
    [state.leads, notify]
  );

  // ==================== CAMPAIGNS ====================
  const createCampaign = useCallback(
    (data) => {
      const cmp = {
        id: uid('cmp'),
        name: data.name.trim(),
        channel: data.channel || 'Google Ads',
        status: data.status || 'active',
        budget: Number(data.budget) || 0,
        spent: Number(data.spent) || 0,
        impressions: Number(data.impressions) || 0,
        clicks: Number(data.clicks) || 0,
        leads: Number(data.leads) || 0,
        conversions: Number(data.conversions) || 0,
        revenue: Number(data.revenue) || 0,
        owner: data.owner || state.settings.defaultOwner,
        startDate: data.startDate || getTodayIso(),
        endDate: data.endDate || getTodayIso(),
      };
      setState((prev) => ({
        ...prev,
        campaigns: [cmp, ...prev.campaigns],
        activities: [
          {
            id: uid('ac'),
            type: 'campaign',
            title: 'Campaign created',
            description: `Launched ${cmp.name} on ${cmp.channel}.`,
            entity: cmp.name,
            leadId: null,
            author: cmp.owner,
            timestamp: new Date().toISOString(),
          },
          ...prev.activities,
        ].slice(0, 60),
      }));
      notify(`Campaign created: ${cmp.name}`);
    },
    [state.settings.defaultOwner, notify]
  );

  const updateCampaign = useCallback(
    (id, updates) => {
      setState((prev) => ({
        ...prev,
        campaigns: prev.campaigns.map((c) => (c.id === id ? { ...c, ...updates } : c)),
      }));
      notify('Campaign updated');
    },
    [notify]
  );

  const toggleCampaignStatus = useCallback(
    (id) => {
      setState((prev) => ({
        ...prev,
        campaigns: prev.campaigns.map((c) => {
          if (c.id !== id) return c;
          const next = c.status === 'active' ? 'paused' : 'active';
          notify(`Campaign ${next === 'active' ? 'resumed' : 'paused'}`);
          return { ...c, status: next };
        }),
      }));
    },
    [notify]
  );

  const deleteCampaign = useCallback(
    (id) => {
      setState((prev) => ({
        ...prev,
        campaigns: prev.campaigns.filter((c) => c.id !== id),
      }));
      notify('Campaign deleted', 'warning');
    },
    [notify]
  );

  // ==================== CLIENTS ====================
  const createClient = useCallback(
    (data) => {
      const client = {
        id: uid('cl'),
        name: data.name.trim(),
        industry: (data.industry || 'Digital').trim(),
        contactName: data.contactName.trim(),
        email: data.email.trim(),
        retainer: Number(data.retainer) || 0,
        health: data.health || 'healthy',
        tier: data.tier || 'Growth',
        owner: data.owner || state.settings.defaultOwner,
        renewalDate: data.renewalDate || getTodayIso(),
        channels: Array.isArray(data.channels) ? data.channels : [],
        notes: (data.notes || '').trim(),
      };
      setState((prev) => ({
        ...prev,
        clients: [client, ...prev.clients],
      }));
      notify(`Client added: ${client.name}`);
    },
    [state.settings.defaultOwner, notify]
  );

  const updateClient = useCallback(
    (id, updates) => {
      setState((prev) => ({
        ...prev,
        clients: prev.clients.map((c) => (c.id === id ? { ...c, ...updates } : c)),
      }));
      notify('Client updated');
    },
    [notify]
  );

  const deleteClient = useCallback(
    (id) => {
      setState((prev) => ({
        ...prev,
        clients: prev.clients.filter((c) => c.id !== id),
      }));
      notify('Client removed', 'warning');
    },
    [notify]
  );

  // ==================== TASKS ====================
  const createTask = useCallback(
    (data) => {
      const task = {
        id: uid('tk'),
        title: data.title.trim(),
        type: data.type || 'Call',
        priority: data.priority || 'medium',
        dueDate: data.dueDate || getTodayIso(),
        completed: false,
        linkedEntity: (data.linkedEntity || 'General').trim(),
        linkedLeadId: data.linkedLeadId || null,
        assignee: data.assignee || state.settings.defaultOwner,
      };
      setState((prev) => ({
        ...prev,
        tasks: [task, ...prev.tasks],
      }));
      notify('Task scheduled');
      return task;
    },
    [state.settings.defaultOwner, notify]
  );

  const toggleTask = useCallback(
    (id) => {
      setState((prev) => {
        const target = prev.tasks.find((t) => t.id === id);
        if (!target) return prev;
        const nextCompleted = !target.completed;
        if (nextCompleted) notify('Task completed');
        return {
          ...prev,
          tasks: prev.tasks.map((t) =>
            t.id === id ? { ...t, completed: nextCompleted } : t
          ),
        };
      });
    },
    [notify]
  );

  const deleteTask = useCallback(
    (id) => {
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.filter((t) => t.id !== id),
      }));
      notify('Task deleted', 'warning');
    },
    [notify]
  );

  // ==================== SETTINGS ====================
  const updateSettings = useCallback(
    (updates) => {
      setState((prev) => ({
        ...prev,
        settings: { ...prev.settings, ...updates },
      }));
      notify('Workspace settings saved');
    },
    [notify]
  );

  const resetDemoData = useCallback(() => {
    const fresh = createSeedData();
    setState(fresh);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // ignore
    }
    notify('Demo data restored');
  }, [notify]);

  // ==================== DERIVED METRICS ====================
  const metrics = useMemo(() => {
    const today = getTodayIso();
    const openLeads = state.leads.filter((l) => l.stage !== 'won' && l.stage !== 'lost');
    const wonLeads = state.leads.filter((l) => l.stage === 'won');
    const lostLeads = state.leads.filter((l) => l.stage === 'lost');

    const pipelineValue = openLeads.reduce((sum, l) => sum + Number(l.value || 0), 0);
    const wonRevenue = wonLeads.reduce((sum, l) => sum + Number(l.value || 0), 0);
    const winRate =
      wonLeads.length + lostLeads.length > 0
        ? (wonLeads.length / (wonLeads.length + lostLeads.length)) * 100
        : 0;

    const totalSpend = state.campaigns.reduce((sum, c) => sum + Number(c.spent || 0), 0);
    const totalBudget = state.campaigns.reduce((sum, c) => sum + Number(c.budget || 0), 0);
    const totalCampaignRevenue = state.campaigns.reduce(
      (sum, c) => sum + Number(c.revenue || 0),
      0
    );
    const totalCampaignLeads = state.campaigns.reduce((sum, c) => sum + Number(c.leads || 0), 0);
    const totalClicks = state.campaigns.reduce((sum, c) => sum + Number(c.clicks || 0), 0);
    const totalImpressions = state.campaigns.reduce(
      (sum, c) => sum + Number(c.impressions || 0),
      0
    );

    const blendedRoas = totalSpend > 0 ? totalCampaignRevenue / totalSpend : 0;
    const avgCpl = totalCampaignLeads > 0 ? totalSpend / totalCampaignLeads : 0;
    const monthlyRetainer = state.clients.reduce((sum, c) => sum + Number(c.retainer || 0), 0);
    const overdueTasks = state.tasks.filter((t) => !t.completed && t.dueDate < today).length;
    const openTasks = state.tasks.filter((t) => !t.completed).length;

    const channelStats = CHANNELS.map((ch) => {
      const chCampaigns = state.campaigns.filter((c) => c.channel === ch.id);
      const chLeads = state.leads.filter((l) => l.source === ch.id);
      const spend = chCampaigns.reduce((s, c) => s + Number(c.spent || 0), 0);
      const budget = chCampaigns.reduce((s, c) => s + Number(c.budget || 0), 0);
      const revenue =
        chCampaigns.reduce((s, c) => s + Number(c.revenue || 0), 0) ||
        chLeads.filter((l) => l.stage === 'won').reduce((s, l) => s + Number(l.value || 0), 0);
      const leadsCount =
        chCampaigns.reduce((s, c) => s + Number(c.leads || 0), 0) || chLeads.length;
      const conversions = chCampaigns.reduce((s, c) => s + Number(c.conversions || 0), 0);
      const roas = spend > 0 ? revenue / spend : revenue > 0 ? 12.0 : 0;
      const cpl = leadsCount > 0 && spend > 0 ? spend / leadsCount : 0;
      const cvr = leadsCount > 0 ? (conversions / leadsCount) * 100 : 0;

      return {
        ...ch,
        spend,
        budget,
        revenue,
        leads: leadsCount,
        crmLeads: chLeads.length,
        conversions,
        roas,
        cpl,
        cvr,
        campaignCount: chCampaigns.length,
      };
    });

    const stageStats = PIPELINE_STAGES.map((st) => {
      const items = state.leads.filter((l) => l.stage === st.id);
      return {
        ...st,
        count: items.length,
        value: items.reduce((s, l) => s + Number(l.value || 0), 0),
      };
    });

    return {
      openLeadsCount: openLeads.length,
      wonLeadsCount: wonLeads.length,
      pipelineValue,
      wonRevenue,
      winRate,
      totalSpend,
      totalBudget,
      totalCampaignRevenue,
      totalCampaignLeads,
      totalClicks,
      totalImpressions,
      blendedRoas,
      avgCpl,
      monthlyRetainer,
      overdueTasks,
      openTasks,
      activeCampaigns: state.campaigns.filter((c) => c.status === 'active').length,
      channelStats,
      stageStats,
    };
  }, [state.leads, state.campaigns, state.clients, state.tasks]);

  return {
    state,
    metrics,
    toasts,
    notify,
    addActivity,
    createLead,
    updateLead,
    moveLeadStage,
    deleteLead,
    logLeadActivity,
    createCampaign,
    updateCampaign,
    toggleCampaignStatus,
    deleteCampaign,
    createClient,
    updateClient,
    deleteClient,
    createTask,
    toggleTask,
    deleteTask,
    updateSettings,
    resetDemoData,
  };
}
