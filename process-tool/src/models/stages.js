/**
 * Marketing Process Stages
 * Future State: Strategy & Narrative Driven
 * 7-stage process from asset-led to storytelling-led
 */

export const StageStatus = {
  NOT_STARTED: 'not_started',
  IN_PROGRESS: 'in_progress',
  IN_REVIEW: 'in_review',
  APPROVED: 'approved',
  BLOCKED: 'blocked',
};

export const STAGES = [
  {
    id: 1,
    key: 'hindsighting',
    name: 'Hindsighting',
    description: 'Performance analysis of previous campaigns to scale what wins and eliminate repeat mistakes.',
    reviewCycle: null,
    deliverables: [
      'Campaign performance report',
      'Key wins & losses analysis',
      'Recommendations for future strategy',
      'Audience insight summary',
    ],
    processImplication: 'Alignment to scale what wins and eliminate/avoid repeat mistakes.',
    requiredBriefs: ['performance_report'],
    gateApprovals: ['marketing_lead'],
  },
  {
    id: 2,
    key: 'business_strategy',
    name: 'Business Strategy',
    description: 'Define business objectives and customer/audience brief to anchor the campaign direction.',
    reviewCycle: 'Business Strategy Review',
    deliverables: [
      'Business objectives document',
      'Customer/audience brief',
      'Market context analysis',
      'Strategic priorities alignment',
    ],
    processImplication: 'Prioritize what matters most — focus teams on highest-impact efforts.',
    requiredBriefs: ['business_objectives', 'audience_brief'],
    gateApprovals: ['business_lead', 'marketing_lead'],
  },
  {
    id: 3,
    key: 'story_product_plan',
    name: 'Story & Product Plan',
    description: 'Create a single, aligned story plan that anchors overarching business priorities and defines cohesive storytelling.',
    reviewCycle: 'Story & Messaging Review',
    deliverables: [
      'Unified story plan',
      'Product narrative alignment',
      'Key messaging framework',
      'Story arc and themes',
    ],
    processImplication: 'Anchor overarching business priorities, define cohesive storytelling.',
    requiredBriefs: ['story_plan', 'messaging_framework'],
    gateApprovals: ['creative_director', 'marketing_lead'],
  },
  {
    id: 4,
    key: 'content_channel_asset_plan',
    name: 'Content, Channel & Asset Plan',
    description: 'Translate story plans into channel-specific briefs, aligning to the master calendar and overarching platforms.',
    reviewCycle: 'Strategy & Messaging Expansion',
    deliverables: [
      'Channel-specific content briefs',
      'Asset requirements list',
      'Master calendar alignment',
      'Platform distribution plan',
    ],
    processImplication: 'Activate solutions aligned to the master calendar and overarching platforms.',
    requiredBriefs: ['channel_brief', 'asset_plan', 'calendar_alignment'],
    gateApprovals: ['channel_lead', 'creative_director'],
  },
  {
    id: 5,
    key: 'asset_contentering',
    name: 'Asset Contentering',
    description: 'Assets produced to brief with review cycles ensuring alignment to strategy.',
    reviewCycle: 'Asset Production Review',
    deliverables: [
      'Produced assets (per brief specs)',
      'Asset compliance checklist',
      'Strategy alignment validation',
      'Production status tracker',
    ],
    processImplication: 'Investing early in Steps 1-4 enables higher-quality creative and shorter downstream cycles.',
    requiredBriefs: ['production_brief'],
    gateApprovals: ['production_lead', 'creative_director'],
  },
  {
    id: 6,
    key: 'shoot_create',
    name: 'Shoot & Create',
    description: 'Creative capture and content delivery, with sampling and production reviews.',
    reviewCycle: 'Sample & Production Review',
    deliverables: [
      'Final creative assets',
      'Shoot deliverables',
      'Content packages per channel',
      'Sample/proof approvals',
    ],
    processImplication: 'Higher-quality creative output from strong upstream planning.',
    requiredBriefs: ['shoot_brief', 'creative_brief'],
    gateApprovals: ['creative_director', 'production_lead'],
  },
  {
    id: 7,
    key: 'final_review_go_live',
    name: 'Final Review & Go Live',
    description: 'Readiness and quality checks, final approvals, and campaign launch.',
    reviewCycle: 'Enable Approvals',
    deliverables: [
      'Final quality review report',
      'Go-live checklist',
      'Launch readiness sign-off',
      'Distribution confirmation',
    ],
    processImplication: 'Readiness and quality assurance before market activation.',
    requiredBriefs: ['go_live_checklist'],
    gateApprovals: ['marketing_lead', 'business_lead', 'creative_director'],
  },
];

export function getStageByKey(key) {
  return STAGES.find(s => s.key === key);
}

export function getStageById(id) {
  return STAGES.find(s => s.id === id);
}

export function getNextStage(currentStageId) {
  return STAGES.find(s => s.id === currentStageId + 1) || null;
}

export function getPreviousStage(currentStageId) {
  return STAGES.find(s => s.id === currentStageId - 1) || null;
}
