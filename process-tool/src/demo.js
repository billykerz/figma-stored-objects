/**
 * Demo: Marketing Process Tool
 * Walks through a complete campaign lifecycle demonstrating all 7 stages.
 */

import { ProcessEngine } from './engine/process-engine.js';
import { HindsightingModule, InsightCategory, ImpactLevel } from './modules/hindsighting.js';
import { CalendarModule } from './modules/calendar.js';
import { createBrief, BriefType, createDocument, DocType } from './models/brief.js';
import { submitReview, ReviewStatus } from './models/review.js';

const engine = new ProcessEngine();
const hindsighting = new HindsightingModule(engine);
const calendar = new CalendarModule();

function divider(title) {
  console.log(`\n${'═'.repeat(60)}`);
  console.log(`  ${title}`);
  console.log(`${'═'.repeat(60)}`);
}

// ──────────────────────────────────────────────────────────
// 1. CREATE CAMPAIGN
// ──────────────────────────────────────────────────────────

divider('1. CREATE CAMPAIGN');

const campaign = engine.initCampaign({
  name: 'Summer 2026 — Brand Storytelling Launch',
  description: 'Narrative-driven campaign shifting from asset-led to storytelling-led marketing',
  owner: 'Sarah Chen (Marketing Director)',
  targetLaunchDate: '2026-06-01',
});

console.log(`Campaign created: ${campaign.id} — ${campaign.name}`);
console.log(`Starting at Stage 1: Hindsighting`);

// ──────────────────────────────────────────────────────────
// STAGE 1: HINDSIGHTING
// ──────────────────────────────────────────────────────────

divider('STAGE 1: HINDSIGHTING — Performance Analysis');

// Add insights from previous campaigns
engine.addInsight(campaign.id, {
  category: InsightCategory.PERFORMANCE,
  finding: 'Q4 2025 campaign saw 40% higher engagement with story-driven content vs asset-heavy posts',
  recommendation: 'Lead with narrative; use assets to support, not lead',
  impact: ImpactLevel.HIGH,
  source: 'Q4 2025 Campaign Analytics',
});

engine.addInsight(campaign.id, {
  category: InsightCategory.AUDIENCE,
  finding: '25-34 age group responded 2x better to behind-the-scenes storytelling',
  recommendation: 'Include authentic, behind-the-scenes content in the narrative plan',
  impact: ImpactLevel.HIGH,
  source: 'Audience Research Report',
});

engine.addInsight(campaign.id, {
  category: InsightCategory.CHANNEL,
  finding: 'Instagram Reels outperformed static posts by 3x, TikTok engagement grew 150%',
  recommendation: 'Prioritize short-form video channels in content distribution',
  impact: ImpactLevel.MEDIUM,
  source: 'Channel Performance Dashboard',
});

console.log(`Added ${engine.getInsights(campaign.id).length} hindsighting insights`);

// Add required brief and approve
const perfReport = createBrief({
  campaignId: campaign.id,
  type: BriefType.PERFORMANCE_REPORT,
  title: 'Q4 2025 Campaign Performance Report',
  content: 'Comprehensive analysis of Q4 performance metrics, audience engagement, and channel effectiveness.',
  author: 'Analytics Team',
  stageId: 1,
});
engine.addBrief(campaign.id, perfReport);
engine.approveBrief(campaign.id, perfReport.id);
console.log(`Brief created and approved: ${perfReport.id}`);

// Stage 1 has no review cycle, advance directly
const advance1 = engine.advanceStage(campaign.id, { force: false });
console.log(advance1.message);

// ──────────────────────────────────────────────────────────
// STAGE 2: BUSINESS STRATEGY
// ──────────────────────────────────────────────────────────

divider('STAGE 2: BUSINESS STRATEGY — Objectives & Audience');

const bizObjBrief = createBrief({
  campaignId: campaign.id,
  type: BriefType.BUSINESS_OBJECTIVES,
  title: 'Summer 2026 Business Objectives',
  content: 'Increase brand awareness by 25%, drive 15% growth in key segments, establish storytelling-led positioning.',
  author: 'Sarah Chen',
  stageId: 2,
});
engine.addBrief(campaign.id, bizObjBrief);
engine.approveBrief(campaign.id, bizObjBrief.id);

const audienceBrief = createBrief({
  campaignId: campaign.id,
  type: BriefType.AUDIENCE_BRIEF,
  title: 'Target Audience Profile',
  content: 'Primary: 25-34 professionals seeking authentic brand stories. Secondary: 18-24 digital natives.',
  author: 'Research Team',
  stageId: 2,
});
engine.addBrief(campaign.id, audienceBrief);
engine.approveBrief(campaign.id, audienceBrief.id);
console.log('Business objectives and audience briefs approved');

// Initiate and complete review
const review2 = engine.initiateReview(campaign.id, 2);
submitReview(review2, 'business_lead', ReviewStatus.APPROVED, 'Strategy aligns with annual targets');
submitReview(review2, 'marketing_lead', ReviewStatus.APPROVED, 'Clear objectives, well-defined audience');
console.log(`Review cycle: ${review2.reviewType} — ${review2.status}`);

const advance2 = engine.advanceStage(campaign.id);
console.log(advance2.message);

// ──────────────────────────────────────────────────────────
// STAGE 3: STORY & PRODUCT PLAN
// ──────────────────────────────────────────────────────────

divider('STAGE 3: STORY & PRODUCT PLAN — Unified Narrative');

const storyPlan = createBrief({
  campaignId: campaign.id,
  type: BriefType.STORY_PLAN,
  title: 'Summer 2026 Story Arc',
  content: 'Three-act narrative: Discovery → Connection → Transformation. Anchored in customer journeys.',
  author: 'Creative Strategy Team',
  stageId: 3,
});
engine.addBrief(campaign.id, storyPlan);
engine.approveBrief(campaign.id, storyPlan.id);

const msgFramework = createBrief({
  campaignId: campaign.id,
  type: BriefType.MESSAGING_FRAMEWORK,
  title: 'Key Messaging Framework',
  content: 'Core message: "Every story matters." Supporting pillars: Authenticity, Community, Innovation.',
  author: 'Creative Strategy Team',
  stageId: 3,
});
engine.addBrief(campaign.id, msgFramework);
engine.approveBrief(campaign.id, msgFramework.id);
console.log('Story plan and messaging framework approved');

const review3 = engine.initiateReview(campaign.id, 3);
submitReview(review3, 'creative_director', ReviewStatus.APPROVED, 'Strong narrative arc');
submitReview(review3, 'marketing_lead', ReviewStatus.APPROVED, 'Messaging aligns with brand voice');
console.log(`Review: ${review3.status}`);

engine.advanceStage(campaign.id);
console.log('Advanced to Stage 4');

// ──────────────────────────────────────────────────────────
// STAGE 4: CONTENT, CHANNEL & ASSET PLAN
// ──────────────────────────────────────────────────────────

divider('STAGE 4: CONTENT, CHANNEL & ASSET PLAN');

const channelBrief = createBrief({
  campaignId: campaign.id,
  type: BriefType.CHANNEL_BRIEF,
  title: 'Channel Distribution Plan',
  content: 'Instagram (Reels+Stories), TikTok (short-form), YouTube (hero content), LinkedIn (thought leadership)',
  author: 'Channel Strategy Team',
  stageId: 4,
});
engine.addBrief(campaign.id, channelBrief);
engine.approveBrief(campaign.id, channelBrief.id);

const assetPlan = createBrief({
  campaignId: campaign.id,
  type: BriefType.ASSET_PLAN,
  title: 'Asset Requirements & Specs',
  content: '12 Reels, 6 TikToks, 2 YouTube hero videos, 20 static posts, 8 Stories sequences',
  author: 'Production Planning',
  stageId: 4,
});
engine.addBrief(campaign.id, assetPlan);
engine.approveBrief(campaign.id, assetPlan.id);

const calendarBrief = createBrief({
  campaignId: campaign.id,
  type: BriefType.CALENDAR_ALIGNMENT,
  title: 'Master Calendar Alignment',
  content: 'Aligned to June-August window. Teaser phase: May 15-31. Launch: June 1. Sustain: June-August.',
  author: 'Campaign Operations',
  stageId: 4,
});
engine.addBrief(campaign.id, calendarBrief);
engine.approveBrief(campaign.id, calendarBrief.id);
console.log('Channel, asset, and calendar briefs approved');

// Add milestones
calendar.addMilestone({ campaignId: campaign.id, stageId: 4, title: 'Teaser Phase Begins', date: '2026-05-15' });
calendar.addMilestone({ campaignId: campaign.id, stageId: 7, title: 'Campaign Launch', date: '2026-06-01' });
console.log('Calendar milestones set');

const review4 = engine.initiateReview(campaign.id, 4);
submitReview(review4, 'channel_lead', ReviewStatus.APPROVED, 'Channel mix is strong');
submitReview(review4, 'creative_director', ReviewStatus.APPROVED, 'Asset plan supports the narrative');
engine.advanceStage(campaign.id);
console.log('Advanced to Stage 5');

// ──────────────────────────────────────────────────────────
// STAGE 5: ASSET CONTENTERING
// ──────────────────────────────────────────────────────────

divider('STAGE 5: ASSET CONTENTERING — Production');

const prodBrief = createBrief({
  campaignId: campaign.id,
  type: BriefType.PRODUCTION_BRIEF,
  title: 'Production Brief — Summer 2026',
  content: 'All assets produced to channel specs. Video: 9:16 + 16:9. Photo: 1:1 + 4:5. Brand guidelines v3.2.',
  author: 'Production Manager',
  stageId: 5,
});
engine.addBrief(campaign.id, prodBrief);
engine.approveBrief(campaign.id, prodBrief.id);

// Simulate a blocker
const blocker = engine.addBlocker(campaign.id, 5, {
  description: 'Key talent unavailable for May shoot dates',
  severity: 'high',
  assignee: 'Production Manager',
});
console.log(`Blocker added: ${blocker.id} — ${blocker.description}`);

// Resolve it
engine.resolveBlocker(campaign.id, 5, blocker.id, 'Rescheduled shoot to May 5-7 with backup talent confirmed');
console.log('Blocker resolved');

const review5 = engine.initiateReview(campaign.id, 5);
submitReview(review5, 'production_lead', ReviewStatus.APPROVED, 'Assets on spec and on brand');
submitReview(review5, 'creative_director', ReviewStatus.APPROVED, 'Quality meets standards');
engine.advanceStage(campaign.id);
console.log('Advanced to Stage 6');

// ──────────────────────────────────────────────────────────
// STAGE 6: SHOOT & CREATE
// ──────────────────────────────────────────────────────────

divider('STAGE 6: SHOOT & CREATE');

const shootBrief = createBrief({
  campaignId: campaign.id,
  type: BriefType.SHOOT_BRIEF,
  title: 'Shoot Day Brief',
  content: '3-day shoot: Day 1 hero content, Day 2 behind-the-scenes, Day 3 product features',
  author: 'Creative Director',
  stageId: 6,
});
engine.addBrief(campaign.id, shootBrief);
engine.approveBrief(campaign.id, shootBrief.id);

const creativeBrief = createBrief({
  campaignId: campaign.id,
  type: BriefType.CREATIVE_BRIEF,
  title: 'Creative Direction — Summer 2026',
  content: 'Warm, natural lighting. Authentic moments over posed shots. Story-first, product-second.',
  author: 'Creative Director',
  stageId: 6,
});
engine.addBrief(campaign.id, creativeBrief);
engine.approveBrief(campaign.id, creativeBrief.id);

const review6 = engine.initiateReview(campaign.id, 6);
submitReview(review6, 'creative_director', ReviewStatus.APPROVED, 'Creative output is exceptional');
submitReview(review6, 'production_lead', ReviewStatus.APPROVED, 'All deliverables complete');
engine.advanceStage(campaign.id);
console.log('Advanced to Stage 7');

// ──────────────────────────────────────────────────────────
// STAGE 7: FINAL REVIEW & GO LIVE
// ──────────────────────────────────────────────────────────

divider('STAGE 7: FINAL REVIEW & GO LIVE');

const goLive = createBrief({
  campaignId: campaign.id,
  type: BriefType.GO_LIVE_CHECKLIST,
  title: 'Go-Live Readiness Checklist',
  content: 'All assets QA checked, scheduling confirmed, tracking pixels live, team briefed, stakeholders signed off.',
  author: 'Campaign Manager',
  stageId: 7,
});
engine.addBrief(campaign.id, goLive);
engine.approveBrief(campaign.id, goLive.id);

const review7 = engine.initiateReview(campaign.id, 7);
submitReview(review7, 'marketing_lead', ReviewStatus.APPROVED, 'Campaign ready for launch');
submitReview(review7, 'business_lead', ReviewStatus.APPROVED, 'Aligned to business objectives');
submitReview(review7, 'creative_director', ReviewStatus.APPROVED, 'Creative quality approved');
console.log(`Final review: ${review7.status}`);

// ──────────────────────────────────────────────────────────
// CAMPAIGN REPORT
// ──────────────────────────────────────────────────────────

divider('CAMPAIGN REPORT');

const report = engine.generateReport(campaign.id);
console.log(`Campaign: ${report.campaign.name}`);
console.log(`Owner: ${report.campaign.owner}`);
console.log(`Target Launch: ${report.campaign.targetLaunchDate}`);
console.log(`Progress: ${report.progress.percentage}% (${report.progress.completedStages}/${report.progress.totalStages} stages complete)`);
console.log(`Current Stage: ${report.currentStage.name} — ${report.currentStage.status}`);
console.log(`Briefs: ${report.briefCount} | Documents: ${report.documentCount} | Insights: ${report.insightCount}`);
console.log(`Total Events: ${report.totalEvents}`);

// ──────────────────────────────────────────────────────────
// HINDSIGHTING ANALYSIS
// ──────────────────────────────────────────────────────────

divider('HINDSIGHTING ANALYSIS');

const analysis = hindsighting.analyzeCompletedCampaign(campaign.id);
console.log(`Duration: ${analysis.totalDuration.days} days`);
console.log(`Blockers: ${analysis.blockerAnalysis.total} total (${analysis.blockerAnalysis.resolved} resolved)`);
console.log(`Reviews: ${analysis.reviewEfficiency.approved} approved`);

const recommendations = hindsighting.generateRecommendations(analysis);
if (recommendations.length > 0) {
  console.log('\nRecommendations:');
  for (const r of recommendations) {
    console.log(`  [${r.impact}] ${r.finding}`);
    console.log(`  → ${r.recommendation}`);
  }
}

// Timeline
divider('CAMPAIGN TIMELINE');
const timeline = calendar.getTimeline(campaign.id);
for (const m of timeline.milestones) {
  console.log(`  ${m.date} — ${m.title}`);
}

console.log(`\n${'═'.repeat(60)}`);
console.log('  Demo complete! Run "npm run cli" for interactive mode.');
console.log(`${'═'.repeat(60)}\n`);
