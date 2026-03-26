#!/usr/bin/env node

/**
 * CLI Interface for Marketing Process Tool
 * Interactive command-line tool for managing campaigns through the 7-stage process.
 */

import { ProcessEngine } from '../engine/process-engine.js';
import { HindsightingModule } from '../modules/hindsighting.js';
import { CalendarModule } from '../modules/calendar.js';
import { createBrief, BriefType } from '../models/brief.js';
import { createDocument, DocType } from '../models/brief.js';
import { STAGES } from '../models/stages.js';
import { submitReview, ReviewStatus } from '../models/review.js';
import * as readline from 'node:readline';

const engine = new ProcessEngine();
const hindsighting = new HindsightingModule(engine);
const calendar = new CalendarModule();

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function prompt(question) {
  return new Promise(resolve => rl.question(question, resolve));
}

function printHeader() {
  console.log('\n╔══════════════════════════════════════════════════════════════╗');
  console.log('║     Marketing Process Tool: Asset-Led → Storytelling-Led    ║');
  console.log('║          Future State: Strategy & Narrative Driven          ║');
  console.log('╚══════════════════════════════════════════════════════════════╝\n');
}

function printStages() {
  console.log('\n  THE 7-STAGE PROCESS:');
  console.log('  ┌─────┬─────┬─────┬─────┬─────┬─────┬─────┐');
  console.log('  │  1  │  2  │  3  │  4  │  5  │  6  │  7  │');
  console.log('  ├─────┼─────┼─────┼─────┼─────┼─────┼─────┤');
  console.log('  │HIND │BUSI │STOR │CONT │ASSE │SHOO │FINA │');
  console.log('  │SIGH │NESS │Y &  │ENT  │T    │T &  │L RE │');
  console.log('  │TING │STRA │PROD │CHAN  │CONT │CREA │VIEW │');
  console.log('  │     │TEGY │PLAN │PLAN │ENTR │TE   │& GO │');
  console.log('  └─────┴─────┴─────┴─────┴─────┴─────┴─────┘\n');
}

function printHelp() {
  console.log(`
  COMMANDS:
  ─────────────────────────────────────────────────
  stages              Show all 7 process stages
  new                 Create a new campaign
  list                List all campaigns
  status <id>         Show campaign status
  advance <id>        Advance campaign to next stage
  advance <id> force  Force-advance (skip validation)

  brief <id>          Add a brief to a campaign
  approve-brief <id>  Approve a brief
  doc <id>            Add a document to a campaign

  review <id>         Initiate review cycle for current stage
  submit-review <id>  Submit a review decision

  blocker <id>        Add a blocker to current stage
  resolve <id>        Resolve a blocker

  note <id>           Add a note to current stage
  insight <id>        Add a hindsighting insight
  analyze <id>        Run hindsighting analysis

  milestone <id>      Add calendar milestone
  timeline <id>       View campaign timeline

  report <id>         Generate campaign report
  log <id>            View campaign event log

  help                Show this help
  quit                Exit
  `);
}

function printStatus(status) {
  console.log(`\n  Campaign: ${status.campaignName} (${status.campaignId})`);
  console.log(`  Progress: ${status.progress.percentage}% (${status.progress.completedStages}/${status.progress.totalStages} stages)\n`);

  for (const stage of status.stages) {
    const indicator = stage.status === 'approved' ? '✓'
      : stage.status === 'in_progress' ? '►'
      : stage.status === 'in_review' ? '◎'
      : stage.status === 'blocked' ? '✗'
      : '○';
    const blockerFlag = stage.hasBlockers ? ' [BLOCKED]' : '';
    console.log(`  ${indicator} Stage ${stage.id}: ${stage.name} — ${stage.status}${blockerFlag}`);
  }
  console.log('');
}

async function handleCommand(input) {
  const parts = input.trim().split(/\s+/);
  const cmd = parts[0]?.toLowerCase();
  const arg = parts[1];
  const arg2 = parts[2];

  try {
    switch (cmd) {
      case 'stages':
        printStages();
        for (const s of STAGES) {
          console.log(`  ${s.id}. ${s.name}`);
          console.log(`     ${s.description}`);
          if (s.reviewCycle) console.log(`     Review: ${s.reviewCycle}`);
          console.log(`     Deliverables: ${s.deliverables.join(', ')}`);
          console.log('');
        }
        break;

      case 'new': {
        const name = await prompt('  Campaign name: ');
        const description = await prompt('  Description: ');
        const owner = await prompt('  Owner: ');
        const targetLaunchDate = await prompt('  Target launch date (YYYY-MM-DD): ');
        const campaign = engine.initCampaign({ name, description, owner, targetLaunchDate });
        console.log(`\n  ✓ Campaign created: ${campaign.id} — ${campaign.name}`);
        console.log(`    Now at Stage 1: Hindsighting\n`);
        break;
      }

      case 'list': {
        const campaigns = engine.listCampaigns();
        if (campaigns.length === 0) {
          console.log('\n  No campaigns yet. Use "new" to create one.\n');
        } else {
          console.log('\n  CAMPAIGNS:');
          for (const c of campaigns) {
            const stage = STAGES.find(s => s.id === c.currentStageId);
            console.log(`  ${c.id} | ${c.name} | Stage ${c.currentStageId}: ${stage.name} | ${c.status}`);
          }
          console.log('');
        }
        break;
      }

      case 'status': {
        if (!arg) { console.log('  Usage: status <campaign-id>'); break; }
        const status = engine.getStatus(arg);
        printStatus(status);
        break;
      }

      case 'advance': {
        if (!arg) { console.log('  Usage: advance <campaign-id> [force]'); break; }
        const force = arg2 === 'force';
        const result = engine.advanceStage(arg, { force });
        if (result.success) {
          console.log(`\n  ✓ ${result.message}\n`);
        } else {
          console.log(`\n  ✗ ${result.message}`);
          for (const issue of result.issues) {
            console.log(`    - ${issue}`);
          }
          console.log('  Use "advance <id> force" to override.\n');
        }
        break;
      }

      case 'brief': {
        if (!arg) { console.log('  Usage: brief <campaign-id>'); break; }
        const campaign = engine.getCampaign(arg);
        console.log('\n  Brief types:', Object.values(BriefType).join(', '));
        const type = await prompt('  Brief type: ');
        const title = await prompt('  Title: ');
        const content = await prompt('  Content/summary: ');
        const author = await prompt('  Author: ');
        const brief = createBrief({
          campaignId: arg, type, title, content, author,
          stageId: campaign.currentStageId,
        });
        engine.addBrief(arg, brief);
        console.log(`\n  ✓ Brief created: ${brief.id} (${brief.status})\n`);
        break;
      }

      case 'approve-brief': {
        if (!arg) { console.log('  Usage: approve-brief <campaign-id>'); break; }
        const campaign = engine.getCampaign(arg);
        console.log('\n  Briefs:');
        for (const b of campaign.briefs) {
          console.log(`    ${b.id} | ${b.type} | ${b.title} | ${b.status}`);
        }
        const briefId = await prompt('  Brief ID to approve: ');
        engine.approveBrief(arg, briefId);
        console.log(`\n  ✓ Brief ${briefId} approved\n`);
        break;
      }

      case 'doc': {
        if (!arg) { console.log('  Usage: doc <campaign-id>'); break; }
        const campaign = engine.getCampaign(arg);
        console.log('\n  Doc types:', Object.values(DocType).join(', '));
        const type = await prompt('  Document type: ');
        const title = await prompt('  Title: ');
        const content = await prompt('  Content/summary: ');
        const author = await prompt('  Author: ');
        const doc = createDocument({
          campaignId: arg, type, title, content, author,
          stageId: campaign.currentStageId,
        });
        engine.addDocument(arg, doc);
        console.log(`\n  ✓ Document created: ${doc.id}\n`);
        break;
      }

      case 'review': {
        if (!arg) { console.log('  Usage: review <campaign-id>'); break; }
        const campaign = engine.getCampaign(arg);
        const review = engine.initiateReview(arg, campaign.currentStageId);
        console.log(`\n  ✓ Review cycle initiated: ${review.id}`);
        console.log(`    Type: ${review.reviewType}`);
        console.log(`    Reviewers: ${review.reviewers.map(r => r.role).join(', ')}\n`);
        break;
      }

      case 'submit-review': {
        if (!arg) { console.log('  Usage: submit-review <campaign-id>'); break; }
        const campaign = engine.getCampaign(arg);
        const activeReviews = campaign.reviewCycles.filter(r => r.status !== 'approved' && r.status !== 'rejected');
        if (activeReviews.length === 0) {
          console.log('\n  No active review cycles.\n');
          break;
        }
        for (const r of activeReviews) {
          console.log(`  ${r.id} | ${r.reviewType} | ${r.status}`);
          for (const rev of r.reviewers) {
            console.log(`    ${rev.role}: ${rev.status}`);
          }
        }
        const reviewId = await prompt('  Review ID: ');
        const role = await prompt('  Your role: ');
        const decision = await prompt('  Decision (approved/changes_requested/rejected): ');
        const comments = await prompt('  Comments: ');
        const review = activeReviews.find(r => r.id === reviewId);
        if (review) {
          submitReview(review, role, decision, comments);
          console.log(`\n  ✓ Review submitted. Cycle status: ${review.status}\n`);
        }
        break;
      }

      case 'blocker': {
        if (!arg) { console.log('  Usage: blocker <campaign-id>'); break; }
        const campaign = engine.getCampaign(arg);
        const description = await prompt('  Blocker description: ');
        const severity = await prompt('  Severity (high/medium/low): ');
        const assignee = await prompt('  Assignee: ');
        const blocker = engine.addBlocker(arg, campaign.currentStageId, { description, severity, assignee });
        console.log(`\n  ✓ Blocker added: ${blocker.id}\n`);
        break;
      }

      case 'resolve': {
        if (!arg) { console.log('  Usage: resolve <campaign-id>'); break; }
        const campaign = engine.getCampaign(arg);
        const stageState = campaign.stages.find(s => s.stageId === campaign.currentStageId);
        const activeBlockers = stageState.blockers.filter(b => !b.resolvedAt);
        if (activeBlockers.length === 0) {
          console.log('\n  No active blockers.\n');
          break;
        }
        for (const b of activeBlockers) {
          console.log(`  ${b.id} | ${b.description} | ${b.severity}`);
        }
        const blockerId = await prompt('  Blocker ID to resolve: ');
        const resolution = await prompt('  Resolution: ');
        engine.resolveBlocker(arg, campaign.currentStageId, blockerId, resolution);
        console.log(`\n  ✓ Blocker resolved\n`);
        break;
      }

      case 'note': {
        if (!arg) { console.log('  Usage: note <campaign-id>'); break; }
        const campaign = engine.getCampaign(arg);
        const author = await prompt('  Author: ');
        const content = await prompt('  Note: ');
        engine.addNote(arg, campaign.currentStageId, { author, content });
        console.log('\n  ✓ Note added\n');
        break;
      }

      case 'insight': {
        if (!arg) { console.log('  Usage: insight <campaign-id>'); break; }
        const category = await prompt('  Category (performance/audience/channel/creative/timing/messaging/budget): ');
        const finding = await prompt('  Finding: ');
        const recommendation = await prompt('  Recommendation: ');
        const impact = await prompt('  Impact (high/medium/low): ');
        const source = await prompt('  Source: ');
        engine.addInsight(arg, { category, finding, recommendation, impact, source });
        console.log('\n  ✓ Insight recorded\n');
        break;
      }

      case 'analyze': {
        if (!arg) { console.log('  Usage: analyze <campaign-id>'); break; }
        const analysis = hindsighting.analyzeCompletedCampaign(arg);
        console.log('\n  HINDSIGHTING ANALYSIS:');
        console.log(`  Duration: ${analysis.totalDuration.days} days (${analysis.totalDuration.status})`);
        console.log(`  Stage timings:`);
        for (const t of analysis.stageTimings) {
          console.log(`    Stage ${t.stageId} (${t.stageKey}): ${t.daysInStage} days — ${t.status}`);
        }
        console.log(`  Blockers: ${analysis.blockerAnalysis.total} total, ${analysis.blockerAnalysis.active} active`);
        console.log(`  Reviews: ${analysis.reviewEfficiency.approved} approved, ${analysis.reviewEfficiency.pending} pending`);

        const recs = hindsighting.generateRecommendations(analysis);
        if (recs.length > 0) {
          console.log('\n  RECOMMENDATIONS:');
          for (const r of recs) {
            console.log(`    [${r.impact.toUpperCase()}] ${r.finding}`);
            console.log(`    → ${r.recommendation}`);
          }
        }
        console.log('');
        break;
      }

      case 'milestone': {
        if (!arg) { console.log('  Usage: milestone <campaign-id>'); break; }
        const campaign = engine.getCampaign(arg);
        const title = await prompt('  Milestone title: ');
        const date = await prompt('  Date (YYYY-MM-DD): ');
        calendar.addMilestone({ campaignId: arg, stageId: campaign.currentStageId, title, date });
        console.log('\n  ✓ Milestone added\n');
        break;
      }

      case 'timeline': {
        if (!arg) { console.log('  Usage: timeline <campaign-id>'); break; }
        const tl = calendar.getTimeline(arg);
        console.log('\n  TIMELINE:');
        if (tl.milestones.length === 0 && tl.deadlines.length === 0) {
          console.log('  No milestones or deadlines set.\n');
        } else {
          for (const m of tl.milestones) {
            console.log(`    📌 ${m.date} — ${m.title} (Stage ${m.stageId})`);
          }
          for (const d of tl.deadlines) {
            console.log(`    ⏰ ${d.deadline} — Stage ${d.stageId} deadline`);
          }
          console.log('');
        }
        break;
      }

      case 'report': {
        if (!arg) { console.log('  Usage: report <campaign-id>'); break; }
        const report = engine.generateReport(arg);
        console.log('\n  ═══ CAMPAIGN REPORT ═══');
        console.log(`  Campaign: ${report.campaign.name} (${report.campaign.id})`);
        console.log(`  Owner: ${report.campaign.owner}`);
        console.log(`  Target Launch: ${report.campaign.targetLaunchDate}`);
        console.log(`  Progress: ${report.progress.percentage}%`);
        console.log(`  Current Stage: ${report.currentStage.name} (${report.currentStage.status})`);
        console.log(`  Briefs: ${report.briefCount} | Documents: ${report.documentCount} | Insights: ${report.insightCount}`);
        if (report.blockerSummary.length > 0) {
          console.log('  Blockers:');
          for (const b of report.blockerSummary) {
            console.log(`    Stage ${b.stageId}: ${b.active} active, ${b.resolved} resolved`);
          }
        }
        console.log('  ═══════════════════════\n');
        break;
      }

      case 'log': {
        if (!arg) { console.log('  Usage: log <campaign-id>'); break; }
        const events = engine.getEventLog(arg);
        console.log('\n  EVENT LOG:');
        for (const e of events.slice(-20)) {
          console.log(`  ${e.timestamp} | ${e.event} | ${JSON.stringify(e.data)}`);
        }
        console.log('');
        break;
      }

      case 'help':
        printHelp();
        break;

      case 'quit':
      case 'exit':
        console.log('\n  Goodbye!\n');
        rl.close();
        process.exit(0);

      default:
        if (cmd) console.log(`  Unknown command: ${cmd}. Type "help" for available commands.`);
    }
  } catch (err) {
    console.log(`\n  Error: ${err.message}\n`);
  }
}

async function main() {
  printHeader();
  printHelp();

  const ask = () => {
    rl.question('  > ', async (input) => {
      await handleCommand(input);
      ask();
    });
  };

  ask();
}

main();
