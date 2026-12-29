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
  lx_ach: JSON.stringify({badgeRulesVersion:3,events:knowledgeEvents,badges:[],points:10}),
  lx_profile: JSON.stringify({})
});
const notifications = [];
const service = createAchievementService({storage,notifyBadge:id=>notifications.push(id)});

let ach = service.loadAchievements();
assert.equal(ach.badgeRulesVersion,6,'migration must persist the current badge rules version');
assert.ok(ach.badges.includes('knowledge5'),'five or more distinct verified articles must unlock knowledge5 during migration');
assert.ok(!ach.badges.includes('knowledge12'),'ten articles must not unlock the twelve-article tier');
assert.equal(service.getBadgeProgress('knowledge5',ach).current,10,'progress must count distinct article IDs');

service.trackAction('chat');
ach = service.loadAchievements();
assert.ok(ach.badges.includes('knowledge5'),'chat tracking must not clear an already earned knowledge badge');
assert.equal(ach.badgeRulesVersion,6,'chat tracking must not downgrade the badge rules version');
assert.equal(notifications.filter(id=>id==='knowledge5').length,0,'existing migrated badge must not trigger a duplicate popup');

service.trackAction('knowledge','article-11');
ach = service.loadAchievements();
assert.equal(service.getBadgeProgress('knowledge5',ach).current,11,'reading another distinct article must update progress');
assert.equal(notifications.filter(id=>id==='knowledge5').length,0,'an already earned badge must not notify again');

const freshStorage = new MemoryStorage({lx_ach:JSON.stringify({badgeRulesVersion:6,events:knowledgeEvents.slice(0,4),badges:[],points:4})});
const freshNotifications = [];
const fresh = createAchievementService({storage:freshStorage,notifyBadge:id=>freshNotifications.push(id)});
fresh.trackAction('knowledge','article-5');
assert.deepEqual(freshNotifications,['knowledge5'],'badge popup should fire exactly when the threshold is crossed');
const cappedEvents=Array.from({length:2000},(_,i)=>({
  type:'chat',key:'',date:new Date(2020,0,1+i).toISOString().slice(0,10),hour:12
}));
const cappedStorage=new MemoryStorage({
  lx_ach:JSON.stringify({badgeRulesVersion:6,events:cappedEvents,badges:[],points:0,stats:{chatCount:2000,breatheCount:0,quizKeys:[],knowledgeKeys:[],nightDays:[],dawnDays:[]}})
});
const capped=createAchievementService({storage:cappedStorage,notifyBadge:()=>{}});
capped.trackAction('chat');
let cappedAch=capped.loadAchievements();
assert.equal(cappedAch.events.length,2000,'event log should remain bounded');
assert.equal(cappedAch.stats.chatCount,2001,'cumulative chat total must survive pruning');
assert.equal(capped.getBadgeProgress('chat120',cappedAch).current,2001,'badge progress must not fall after pruning');
cappedAch=capped.loadAchievements();
assert.equal(cappedAch.stats.chatCount,2001,'cumulative totals must survive reload');

const legacyBadgeStorage = new MemoryStorage({
  lx_ach: JSON.stringify({
    badgeRulesVersion: 5,
    events: Array.from({length:5},(_,i)=>({type:'breathe',date:'2026-12-0'+(i+1),hour:12})),
    badges: ['breathe10','quiz3'],
    points: 10
  })
});
const legacyBadgeService = createAchievementService({storage:legacyBadgeStorage,notifyBadge:()=>{}});
const migratedBadges = legacyBadgeService.loadAchievements();
assert.ok(migratedBadges.badges.includes('breathe5'),'legacy breathe10 id must migrate to breathe5');
assert.ok(!migratedBadges.badges.includes('breathe10'),'legacy badge id must not remain after migration');
assert.ok(!migratedBadges.badges.includes('quiz3'),'legacy quiz id must migrate or be re-evaluated');
assert.equal(migratedBadges.badgeRulesVersion,6,'legacy badges must persist the current rules version');
assert.equal(legacyBadgeService.getBadgeProgress('breathe5',migratedBadges).target,5,'renamed badge progress must use the matching threshold');

console.log('Achievement migration, unique article progress, badge renaming, and one-time notification checks passed.');
