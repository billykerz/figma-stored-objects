/**
 * Marketing Process Management Tool
 * From Asset-Led to Storytelling-Led
 *
 * Future State: Strategy & Narrative Driven
 * 7-stage process for managing marketing campaigns end-to-end.
 */

export { STAGES, StageStatus, getStageByKey, getStageById } from './models/stages.js';
export { createCampaign, getCampaignStage, getCurrentStage } from './models/campaign.js';
export { createBrief, createDocument, BriefType, BriefStatus, DocType } from './models/brief.js';
export { createReviewCycle, submitReview, ReviewStatus, ReviewerRole } from './models/review.js';
export { ProcessEngine } from './engine/process-engine.js';
export { HindsightingModule, InsightCategory, ImpactLevel } from './modules/hindsighting.js';
export { CalendarModule } from './modules/calendar.js';
