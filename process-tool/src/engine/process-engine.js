/**
 * Process Engine
 * Core orchestrator for the 7-stage marketing process.
 * Handles stage transitions, validation, and campaign lifecycle.
 */

import { STAGES, StageStatus, getStageById, getNextStage } from '../models/stages.js';
import { createCampaign, getCampaignStage, getCurrentStage } from '../models/campaign.js';
import { createReviewCycle, isReviewApproved, ReviewStatus } from '../models/review.js';
import { BriefStatus } from '../models/brief.js';

export class ProcessEngine {
  constructor() {
    this.campaigns = new Map();
    this.eventLog = [];
  }

  // --- Campaign Lifecycle ---

  initCampaign({ name, description, owner, targetLaunchDate }) {
    const campaign = createCampaign({ name, description, owner, targetLaunchDate });
    this.campaigns.set(campaign.id, campaign);
    this.log(campaign.id, 'campaign_created', { name, owner });
    return campaign;
  }

  getCampaign(campaignId) {
    const campaign = this.campaigns.get(campaignId);
    if (!campaign) throw new Error(`Campaign '${campaignId}' not found`);
    return campaign;
  }

  listCampaigns() {
    return Array.from(this.campaigns.values());
  }

  // --- Stage Management ---

  getStatus(campaignId) {
    const campaign = this.getCampaign(campaignId);
    const currentStageDef = getStageById(campaign.currentStageId);
    const currentStageState = getCurrentStage(campaign);

    return {
      campaignId: campaign.id,
      campaignName: campaign.name,
      currentStage: {
        id: currentStageDef.id,
        name: currentStageDef.name,
        status: currentStageState.status,
        reviewCycle: currentStageDef.reviewCycle,
      },
      progress: this.calculateProgress(campaign),
      stages: campaign.stages.map(s => {
        const def = getStageById(s.stageId);
        return {
          id: s.stageId,
          name: def.name,
          status: s.status,
          hasBlockers: s.blockers.length > 0,
        };
      }),
    };
  }

  calculateProgress(campaign) {
    const completed = campaign.stages.filter(s => s.status === StageStatus.APPROVED).length;
    return {
      completedStages: completed,
      totalStages: STAGES.length,
      percentage: Math.round((completed / STAGES.length) * 100),
    };
  }

  // --- Stage Transitions ---

  validateStageCompletion(campaignId, stageId) {
    const campaign = this.getCampaign(campaignId);
    const stageDef = getStageById(stageId);
    const stageState = getCampaignStage(campaign, stageId);
    const issues = [];

    // Check required briefs are approved
    const campaignBriefs = campaign.briefs.filter(b => b.stageId === stageId);
    for (const requiredType of stageDef.requiredBriefs) {
      const brief = campaignBriefs.find(b => b.type === requiredType);
      if (!brief) {
        issues.push(`Missing required brief: ${requiredType}`);
      } else if (brief.status !== BriefStatus.APPROVED) {
        issues.push(`Brief '${requiredType}' is not yet approved (status: ${brief.status})`);
      }
    }

    // Check review cycle is approved (if stage has one)
    if (stageDef.reviewCycle) {
      const review = campaign.reviewCycles.find(
        r => r.stageId === stageId && r.status === ReviewStatus.APPROVED
      );
      if (!review) {
        issues.push(`Review cycle '${stageDef.reviewCycle}' not yet approved`);
      }
    }

    // Check no active blockers
    if (stageState.blockers.length > 0) {
      const activeBlockers = stageState.blockers.filter(b => !b.resolvedAt);
      if (activeBlockers.length > 0) {
        issues.push(`${activeBlockers.length} unresolved blocker(s)`);
      }
    }

    return { valid: issues.length === 0, issues };
  }

  advanceStage(campaignId, { force = false } = {}) {
    const campaign = this.getCampaign(campaignId);
    const currentStageId = campaign.currentStageId;
    const nextStage = getNextStage(currentStageId);

    if (!nextStage) {
      throw new Error('Campaign is already at the final stage');
    }

    if (!force) {
      const validation = this.validateStageCompletion(campaignId, currentStageId);
      if (!validation.valid) {
        return {
          success: false,
          message: 'Stage completion requirements not met',
          issues: validation.issues,
        };
      }
    }

    const now = new Date().toISOString();
    const currentStageState = getCampaignStage(campaign, currentStageId);
    currentStageState.status = StageStatus.APPROVED;
    currentStageState.completedAt = now;

    const nextStageState = getCampaignStage(campaign, nextStage.id);
    nextStageState.status = StageStatus.IN_PROGRESS;
    nextStageState.enteredAt = now;

    campaign.currentStageId = nextStage.id;
    campaign.updatedAt = now;

    this.log(campaignId, 'stage_advanced', {
      from: getStageById(currentStageId).name,
      to: nextStage.name,
      forced: force,
    });

    return {
      success: true,
      message: `Advanced from '${getStageById(currentStageId).name}' to '${nextStage.name}'`,
      currentStage: nextStage,
    };
  }

  // --- Brief Management ---

  addBrief(campaignId, brief) {
    const campaign = this.getCampaign(campaignId);
    campaign.briefs.push(brief);
    campaign.updatedAt = new Date().toISOString();
    this.log(campaignId, 'brief_added', { briefId: brief.id, type: brief.type, title: brief.title });
    return brief;
  }

  approveBrief(campaignId, briefId) {
    const campaign = this.getCampaign(campaignId);
    const brief = campaign.briefs.find(b => b.id === briefId);
    if (!brief) throw new Error(`Brief '${briefId}' not found`);

    brief.status = BriefStatus.APPROVED;
    brief.updatedAt = new Date().toISOString();
    this.log(campaignId, 'brief_approved', { briefId, type: brief.type });
    return brief;
  }

  // --- Document Management ---

  addDocument(campaignId, doc) {
    const campaign = this.getCampaign(campaignId);
    campaign.documents.push(doc);
    campaign.updatedAt = new Date().toISOString();
    this.log(campaignId, 'document_added', { docId: doc.id, type: doc.type, title: doc.title });
    return doc;
  }

  getDocuments(campaignId, { stageId, type } = {}) {
    const campaign = this.getCampaign(campaignId);
    let docs = campaign.documents;
    if (stageId) docs = docs.filter(d => d.stageId === stageId);
    if (type) docs = docs.filter(d => d.type === type);
    return docs;
  }

  // --- Review Cycles ---

  initiateReview(campaignId, stageId) {
    const campaign = this.getCampaign(campaignId);
    const stageDef = getStageById(stageId);

    if (!stageDef.reviewCycle) {
      throw new Error(`Stage '${stageDef.name}' does not have a review cycle`);
    }

    const review = createReviewCycle({
      campaignId,
      stageId,
      reviewType: stageDef.reviewCycle,
      reviewers: stageDef.gateApprovals,
    });

    campaign.reviewCycles.push(review);
    campaign.updatedAt = new Date().toISOString();

    const stageState = getCampaignStage(campaign, stageId);
    stageState.status = StageStatus.IN_REVIEW;

    this.log(campaignId, 'review_initiated', {
      reviewId: review.id,
      reviewType: stageDef.reviewCycle,
      stageId,
    });

    return review;
  }

  // --- Blockers ---

  addBlocker(campaignId, stageId, { description, severity = 'medium', assignee }) {
    const campaign = this.getCampaign(campaignId);
    const stageState = getCampaignStage(campaign, stageId);
    const now = new Date().toISOString();

    const blocker = {
      id: `BLK-${Date.now()}`,
      description,
      severity,
      assignee,
      createdAt: now,
      resolvedAt: null,
      resolution: null,
    };

    stageState.blockers.push(blocker);
    stageState.status = StageStatus.BLOCKED;
    campaign.updatedAt = now;

    this.log(campaignId, 'blocker_added', { blockerId: blocker.id, stageId, description });
    return blocker;
  }

  resolveBlocker(campaignId, stageId, blockerId, resolution) {
    const campaign = this.getCampaign(campaignId);
    const stageState = getCampaignStage(campaign, stageId);
    const blocker = stageState.blockers.find(b => b.id === blockerId);
    if (!blocker) throw new Error(`Blocker '${blockerId}' not found`);

    blocker.resolvedAt = new Date().toISOString();
    blocker.resolution = resolution;

    const activeBlockers = stageState.blockers.filter(b => !b.resolvedAt);
    if (activeBlockers.length === 0) {
      stageState.status = StageStatus.IN_PROGRESS;
    }

    campaign.updatedAt = new Date().toISOString();
    this.log(campaignId, 'blocker_resolved', { blockerId, stageId, resolution });
    return blocker;
  }

  // --- Notes ---

  addNote(campaignId, stageId, { author, content }) {
    const campaign = this.getCampaign(campaignId);
    const stageState = getCampaignStage(campaign, stageId);

    const note = {
      id: `NOTE-${Date.now()}`,
      author,
      content,
      createdAt: new Date().toISOString(),
    };

    stageState.notes.push(note);
    campaign.updatedAt = new Date().toISOString();
    return note;
  }

  // --- Insights (Hindsighting) ---

  addInsight(campaignId, { category, finding, recommendation, impact, source }) {
    const campaign = this.getCampaign(campaignId);
    const now = new Date().toISOString();

    const insight = {
      id: `INS-${Date.now()}`,
      category,
      finding,
      recommendation,
      impact,
      source,
      createdAt: now,
      appliedTo: [],
    };

    campaign.insights.push(insight);
    campaign.updatedAt = now;
    this.log(campaignId, 'insight_added', { insightId: insight.id, category });
    return insight;
  }

  getInsights(campaignId, { category } = {}) {
    const campaign = this.getCampaign(campaignId);
    if (category) return campaign.insights.filter(i => i.category === category);
    return campaign.insights;
  }

  // --- Event Log ---

  log(campaignId, event, data) {
    this.eventLog.push({
      timestamp: new Date().toISOString(),
      campaignId,
      event,
      data,
    });
  }

  getEventLog(campaignId) {
    if (campaignId) return this.eventLog.filter(e => e.campaignId === campaignId);
    return this.eventLog;
  }

  // --- Reporting ---

  generateReport(campaignId) {
    const campaign = this.getCampaign(campaignId);
    const status = this.getStatus(campaignId);
    const events = this.getEventLog(campaignId);

    return {
      campaign: {
        id: campaign.id,
        name: campaign.name,
        owner: campaign.owner,
        targetLaunchDate: campaign.targetLaunchDate,
        createdAt: campaign.createdAt,
      },
      progress: status.progress,
      currentStage: status.currentStage,
      stageDetails: status.stages,
      briefCount: campaign.briefs.length,
      documentCount: campaign.documents.length,
      insightCount: campaign.insights.length,
      totalEvents: events.length,
      blockerSummary: campaign.stages.reduce((acc, s) => {
        const active = s.blockers.filter(b => !b.resolvedAt).length;
        const resolved = s.blockers.filter(b => b.resolvedAt).length;
        if (active + resolved > 0) {
          acc.push({ stageId: s.stageId, active, resolved });
        }
        return acc;
      }, []),
    };
  }
}
