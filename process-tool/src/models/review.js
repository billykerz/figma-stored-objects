/**
 * Review Cycle Model
 * Manages review gates, approvals, and feedback at each stage.
 */

let reviewIdCounter = 1;

export const ReviewStatus = {
  PENDING: 'pending',
  IN_REVIEW: 'in_review',
  APPROVED: 'approved',
  CHANGES_REQUESTED: 'changes_requested',
  REJECTED: 'rejected',
};

export const ReviewerRole = {
  MARKETING_LEAD: 'marketing_lead',
  BUSINESS_LEAD: 'business_lead',
  CREATIVE_DIRECTOR: 'creative_director',
  CHANNEL_LEAD: 'channel_lead',
  PRODUCTION_LEAD: 'production_lead',
};

export function createReviewCycle({ campaignId, stageId, reviewType, reviewers }) {
  const now = new Date().toISOString();
  return {
    id: `REV-${String(reviewIdCounter++).padStart(4, '0')}`,
    campaignId,
    stageId,
    reviewType,
    status: ReviewStatus.PENDING,
    createdAt: now,
    updatedAt: now,
    dueDate: null,
    reviewers: reviewers.map(role => ({
      role,
      status: ReviewStatus.PENDING,
      reviewedAt: null,
      comments: '',
    })),
    decisions: [],
  };
}

export function submitReview(reviewCycle, reviewerRole, status, comments) {
  const reviewer = reviewCycle.reviewers.find(r => r.role === reviewerRole);
  if (!reviewer) throw new Error(`Reviewer role '${reviewerRole}' not found in this review cycle`);

  reviewer.status = status;
  reviewer.reviewedAt = new Date().toISOString();
  reviewer.comments = comments;

  reviewCycle.updatedAt = new Date().toISOString();

  const allReviewed = reviewCycle.reviewers.every(r => r.status !== ReviewStatus.PENDING);
  if (allReviewed) {
    const allApproved = reviewCycle.reviewers.every(r => r.status === ReviewStatus.APPROVED);
    const anyRejected = reviewCycle.reviewers.some(r => r.status === ReviewStatus.REJECTED);

    if (allApproved) {
      reviewCycle.status = ReviewStatus.APPROVED;
    } else if (anyRejected) {
      reviewCycle.status = ReviewStatus.REJECTED;
    } else {
      reviewCycle.status = ReviewStatus.CHANGES_REQUESTED;
    }
  } else {
    reviewCycle.status = ReviewStatus.IN_REVIEW;
  }

  return reviewCycle;
}

export function isReviewApproved(reviewCycle) {
  return reviewCycle.status === ReviewStatus.APPROVED;
}
