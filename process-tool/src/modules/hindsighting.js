/**
 * Hindsighting Module
 * Performance analysis engine for learning from past campaigns.
 * Feeds insights into Stage 1 to scale wins and avoid repeat mistakes.
 */

export const InsightCategory = {
  PERFORMANCE: 'performance',
  AUDIENCE: 'audience',
  CHANNEL: 'channel',
  CREATIVE: 'creative',
  TIMING: 'timing',
  MESSAGING: 'messaging',
  BUDGET: 'budget',
};

export const ImpactLevel = {
  HIGH: 'high',
  MEDIUM: 'medium',
  LOW: 'low',
};

export class HindsightingModule {
  constructor(engine) {
    this.engine = engine;
  }

  analyzeCompletedCampaign(campaignId) {
    const campaign = this.engine.getCampaign(campaignId);
    const events = this.engine.getEventLog(campaignId);

    const analysis = {
      campaignId,
      campaignName: campaign.name,
      totalDuration: this.calculateDuration(campaign),
      stageTimings: this.calculateStageTimings(campaign),
      blockerAnalysis: this.analyzeBlockers(campaign),
      reviewEfficiency: this.analyzeReviews(campaign),
      briefCompleteness: this.analyzeBriefs(campaign),
      eventTimeline: events.length,
    };

    return analysis;
  }

  calculateDuration(campaign) {
    const start = new Date(campaign.createdAt);
    const lastStage = campaign.stages.find(s => s.completedAt);
    if (!lastStage) return { days: 0, status: 'in_progress' };

    const completedStages = campaign.stages.filter(s => s.completedAt);
    const lastCompleted = completedStages.reduce((latest, s) =>
      new Date(s.completedAt) > new Date(latest.completedAt) ? s : latest
    );

    const end = new Date(lastCompleted.completedAt);
    const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    return { days, status: campaign.status };
  }

  calculateStageTimings(campaign) {
    return campaign.stages
      .filter(s => s.enteredAt)
      .map(s => {
        const entered = new Date(s.enteredAt);
        const completed = s.completedAt ? new Date(s.completedAt) : new Date();
        const days = Math.ceil((completed - entered) / (1000 * 60 * 60 * 24));
        return {
          stageId: s.stageId,
          stageKey: s.stageKey,
          daysInStage: days,
          status: s.status,
        };
      });
  }

  analyzeBlockers(campaign) {
    const allBlockers = campaign.stages.flatMap(s =>
      s.blockers.map(b => ({ ...b, stageId: s.stageId }))
    );

    return {
      total: allBlockers.length,
      resolved: allBlockers.filter(b => b.resolvedAt).length,
      active: allBlockers.filter(b => !b.resolvedAt).length,
      byStage: campaign.stages.map(s => ({
        stageId: s.stageId,
        count: s.blockers.length,
      })).filter(s => s.count > 0),
      avgResolutionDays: this.avgResolutionTime(allBlockers),
    };
  }

  avgResolutionTime(blockers) {
    const resolved = blockers.filter(b => b.resolvedAt);
    if (resolved.length === 0) return 0;

    const totalDays = resolved.reduce((sum, b) => {
      const created = new Date(b.createdAt);
      const resolvedAt = new Date(b.resolvedAt);
      return sum + Math.ceil((resolvedAt - created) / (1000 * 60 * 60 * 24));
    }, 0);

    return Math.round(totalDays / resolved.length);
  }

  analyzeReviews(campaign) {
    const reviews = campaign.reviewCycles;
    return {
      total: reviews.length,
      approved: reviews.filter(r => r.status === 'approved').length,
      rejected: reviews.filter(r => r.status === 'rejected').length,
      pending: reviews.filter(r => r.status === 'pending' || r.status === 'in_review').length,
    };
  }

  analyzeBriefs(campaign) {
    const briefs = campaign.briefs;
    return {
      total: briefs.length,
      approved: briefs.filter(b => b.status === 'approved').length,
      draft: briefs.filter(b => b.status === 'draft').length,
      rejected: briefs.filter(b => b.status === 'rejected').length,
    };
  }

  generateRecommendations(analysis) {
    const recommendations = [];

    // Check for slow stages
    for (const timing of analysis.stageTimings) {
      if (timing.daysInStage > 14) {
        recommendations.push({
          category: InsightCategory.TIMING,
          finding: `Stage ${timing.stageId} (${timing.stageKey}) took ${timing.daysInStage} days`,
          recommendation: 'Consider tighter deadlines or earlier stakeholder alignment for this stage.',
          impact: timing.daysInStage > 30 ? ImpactLevel.HIGH : ImpactLevel.MEDIUM,
        });
      }
    }

    // Check blocker patterns
    if (analysis.blockerAnalysis.total > 3) {
      recommendations.push({
        category: InsightCategory.PERFORMANCE,
        finding: `Campaign had ${analysis.blockerAnalysis.total} blockers total`,
        recommendation: 'Invest more in upstream planning (Stages 1-4) to reduce downstream blockers.',
        impact: ImpactLevel.HIGH,
      });
    }

    // Check review efficiency
    if (analysis.reviewEfficiency.rejected > 0) {
      recommendations.push({
        category: InsightCategory.CREATIVE,
        finding: `${analysis.reviewEfficiency.rejected} review cycle(s) were rejected`,
        recommendation: 'Align on review criteria earlier in the process. Consider pre-review check-ins.',
        impact: ImpactLevel.MEDIUM,
      });
    }

    return recommendations;
  }
}
