/**
 * List current team members whose entry nobody has confirmed in the past year.
 *
 * Usage:
 *   pnpm run list-team-reviews
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { getMembersDueForReview } from '../lib/team';
import type { TeamMember } from '../types/team';

const TEAM_PATH = path.join(process.cwd(), 'data', 'team.json');

const members = JSON.parse(readFileSync(TEAM_PATH, 'utf8')) as TeamMember[];
const due = getMembersDueForReview(members);

if (due.length === 0) {
  console.log('Every current member has been reviewed in the past year.');
} else {
  console.log(`${due.length} current member(s) due for a review:`);
  for (const { name, role, lastReviewed } of due) {
    console.log(`- ${name} (${role}), last reviewed: ${lastReviewed ?? 'never'}`);
  }
}
