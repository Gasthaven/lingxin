import assert from 'node:assert/strict';
import { createAchievementService } from '../src/features/achievements/service.js';

class MemoryStorage {
  constructor(entries = {}) { this.data = new Map(Object.entries(entries)); }
  getItem(key) { return this.data.has(key) ? this.data.get(key) : null; }
  setItem(key, value) { this.data.set(key, String(value)); }
}

const knowledgeEvents = Array.from({length:10},(_,i)=>({
  type:'knowledge', key:`article-${i+1}`, date:`2026-12-${String(i+1).padStart(2,'0')}`, hour:12
}));
const storage = new MemoryStorage({
  lx_ach: JSON.stringify({badgeRulesVersion:2,events:knowledgeEvents,badges:[],points:10}),
  lx_profile: JSON.stringify({})
});
const notifications = [];
const service = createAchievementService({storage,notifyBadge:id=>notifications.push(id)});

let ach = service.loadAchievements();
assert.equal(ach.badgeRulesVersion,3,'migration must persist the current badge rules version');
assert.ok(ach.badges.includes('knowledge5'),'five or more distinct verified articles must unlock knowledge5 during migration');
assert.ok(!ach.badges.includes('knowledge20'),'ten articles must not unlock the twelve-article tier');
assert.equal(service.getBadgeProgress('knowledge5',ach).current,10,'progress must count distinct article IDs');

service.trackAction('chat');
ach = service.loadAchievements();
assert.ok(ach.badges.includes('knowledge5'),'chat tracking must not clear an already earned knowledge badge');
assert.equal(ach.badgeRulesVersion,3,'chat tracking must not downgrade the badge rules version');
assert.equal(notifications.filter(id=>id==='knowledge5').length,0,'existing migrated badge must not trigger a duplicate popup');

service.trackAction('knowledge','article-11');
ach = service.loadAchievements();
assert.equal(service.getBadgeProgress('knowledge5',ach).current,11,'reading another distinct article must update progress');
assert.equal(notifications.filter(id=>id==='knowledge5').length,0,'an already earned badge must not notify again');

const freshStorage = new MemoryStorage({lx_ach:JSON.stringify({badgeRulesVersion:3,events:knowledgeEvents.slice(0,4),badges:[],points:4})});
const freshNotifications = [];
const fresh = createAchievementService({storage:freshStorage,notifyBadge:id=>freshNotifications.push(id)});
fresh.trackAction('knowledge','article-5');
assert.deepEqual(freshNotifications,['knowledge5'],'badge popup should fire exactly when the threshold is crossed');
console.log('Achievement migration, unique article progress, and one-time notification checks passed.');
