/**
 * Brief & Document Models
 * Manages briefs, documents, and artifacts that flow through the process.
 */

let briefIdCounter = 1;
let docIdCounter = 1;

export const BriefType = {
  PERFORMANCE_REPORT: 'performance_report',
  BUSINESS_OBJECTIVES: 'business_objectives',
  AUDIENCE_BRIEF: 'audience_brief',
  STORY_PLAN: 'story_plan',
  MESSAGING_FRAMEWORK: 'messaging_framework',
  CHANNEL_BRIEF: 'channel_brief',
  ASSET_PLAN: 'asset_plan',
  CALENDAR_ALIGNMENT: 'calendar_alignment',
  PRODUCTION_BRIEF: 'production_brief',
  SHOOT_BRIEF: 'shoot_brief',
  CREATIVE_BRIEF: 'creative_brief',
  GO_LIVE_CHECKLIST: 'go_live_checklist',
};

export const BriefStatus = {
  DRAFT: 'draft',
  IN_REVIEW: 'in_review',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  SUPERSEDED: 'superseded',
};

export function createBrief({ campaignId, type, title, content, author, stageId }) {
  const now = new Date().toISOString();
  return {
    id: `BRF-${String(briefIdCounter++).padStart(4, '0')}`,
    campaignId,
    type,
    title,
    content,
    author,
    stageId,
    status: BriefStatus.DRAFT,
    version: 1,
    createdAt: now,
    updatedAt: now,
    reviewComments: [],
    attachments: [],
  };
}

export const DocType = {
  STRATEGY: 'strategy',
  CREATIVE: 'creative',
  PRODUCTION: 'production',
  ANALYTICS: 'analytics',
  APPROVAL: 'approval',
  REFERENCE: 'reference',
};

export function createDocument({ campaignId, type, title, content, author, stageId }) {
  const now = new Date().toISOString();
  return {
    id: `DOC-${String(docIdCounter++).padStart(4, '0')}`,
    campaignId,
    type,
    title,
    content,
    author,
    stageId,
    createdAt: now,
    updatedAt: now,
    tags: [],
  };
}
