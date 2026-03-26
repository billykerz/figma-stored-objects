/**
 * Campaign Model
 * Represents a marketing campaign moving through the 7-stage process.
 */

import { STAGES, StageStatus } from './stages.js';

let campaignIdCounter = 1;

export function createCampaign({ name, description, owner, targetLaunchDate }) {
  const now = new Date().toISOString();

  return {
    id: `CAMP-${String(campaignIdCounter++).padStart(4, '0')}`,
    name,
    description,
    owner,
    targetLaunchDate,
    createdAt: now,
    updatedAt: now,
    currentStageId: 1,
    status: 'active',
    stages: STAGES.map(stage => ({
      stageId: stage.id,
      stageKey: stage.key,
      status: stage.id === 1 ? StageStatus.IN_PROGRESS : StageStatus.NOT_STARTED,
      enteredAt: stage.id === 1 ? now : null,
      completedAt: null,
      approvals: {},
      notes: [],
      blockers: [],
    })),
    briefs: [],
    documents: [],
    reviewCycles: [],
    insights: [],
  };
}

export function getCampaignStage(campaign, stageId) {
  return campaign.stages.find(s => s.stageId === stageId);
}

export function getCurrentStage(campaign) {
  return getCampaignStage(campaign, campaign.currentStageId);
}
