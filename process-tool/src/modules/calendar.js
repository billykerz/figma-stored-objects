/**
 * Calendar Module
 * Master calendar alignment and milestone tracking.
 * Ensures campaigns align to the master calendar and overarching platforms.
 */

export class CalendarModule {
  constructor() {
    this.milestones = [];
    this.deadlines = [];
  }

  addMilestone({ campaignId, stageId, title, date, type = 'milestone' }) {
    const milestone = {
      id: `MS-${Date.now()}`,
      campaignId,
      stageId,
      title,
      date,
      type,
      status: 'upcoming',
      createdAt: new Date().toISOString(),
    };
    this.milestones.push(milestone);
    return milestone;
  }

  setStageDeadline({ campaignId, stageId, deadline }) {
    const entry = {
      campaignId,
      stageId,
      deadline,
      createdAt: new Date().toISOString(),
    };
    this.deadlines.push(entry);
    return entry;
  }

  getUpcomingMilestones(campaignId, daysAhead = 30) {
    const now = new Date();
    const cutoff = new Date(now.getTime() + daysAhead * 24 * 60 * 60 * 1000);

    return this.milestones
      .filter(m =>
        (!campaignId || m.campaignId === campaignId) &&
        new Date(m.date) >= now &&
        new Date(m.date) <= cutoff
      )
      .sort((a, b) => new Date(a.date) - new Date(b.date));
  }

  getOverdueDeadlines(campaignId) {
    const now = new Date();
    return this.deadlines
      .filter(d =>
        (!campaignId || d.campaignId === campaignId) &&
        new Date(d.deadline) < now
      );
  }

  getTimeline(campaignId) {
    const milestones = this.milestones
      .filter(m => m.campaignId === campaignId)
      .sort((a, b) => new Date(a.date) - new Date(b.date));

    const deadlines = this.deadlines
      .filter(d => d.campaignId === campaignId)
      .sort((a, b) => new Date(a.deadline) - new Date(b.deadline));

    return { milestones, deadlines };
  }
}
