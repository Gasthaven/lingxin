// 徽章、成长积分与成长树阶段。
// 每枚徽章的 id 与其阈值保持一致；旧版 id 通过 legacyIds 在迁移时自动映射。
export const BADGE_RULES_VERSION = 6;
export const BADGES = [
  // 基础徽章：需要形成真实使用习惯，而不是一次点击即可获得
  {id:'quiz2',        legacyIds:['quiz3'],    ic:'🎭', name:'初识自己',   desc:'完成2种不同的心理测试', metric:'quiz',      target:2,   unit:'种测试', tier:1, condition:'完成2种不同的心理测试'},
  {id:'mood7',                                 ic:'🌻', name:'心灵园丁',   desc:'连续7天记录心情',       metric:'mood',      target:7,   unit:'天',     tier:1, condition:'连续7天记录心情'},
  {id:'nightowl',                              ic:'🦉', name:'深夜守护者', desc:'在3个不同夜晚使用聊天', metric:'night',     target:3,   unit:'个夜晚', tier:1, condition:'在22:00—06:00时段，至少3个不同日期发送消息'},
  {id:'knowledge5',                            ic:'📚', name:'知识探索者', desc:'阅读5篇不同的心理科普', metric:'knowledge', target:5,   unit:'篇',     tier:1, condition:'阅读5篇不同的心理科普文章'},
  {id:'breathe5',     legacyIds:['breathe10'],ic:'🫁', name:'呼吸练习者', desc:'完成5次呼吸练习',       metric:'breathe',   target:5,   unit:'次',     tier:1, condition:'完整完成5次呼吸练习'},
  {id:'chat30',       legacyIds:['chat20'],   ic:'💬', name:'倾诉达人',   desc:'发送30条聊天消息',      metric:'chat',      target:30,  unit:'条',     tier:1, condition:'累计发送30条聊天消息'},
  // 进阶徽章：鼓励长期、持续且多样化的使用
  {id:'quiz4',        legacyIds:['quiz10'],   ic:'🏆', name:'深度探索者', desc:'完成4种不同的心理测试', metric:'quiz',      target:4,   unit:'种测试', tier:2, condition:'完成4种不同的心理测试'},
  {id:'mood30',                                ic:'🌳', name:'心灵守护者', desc:'连续30天记录心情',      metric:'mood',      target:30,  unit:'天',     tier:2, condition:'连续30天记录心情'},
  {id:'dawnbreak',                             ic:'🌅', name:'晨光使者',   desc:'在10个不同清晨使用聊天', metric:'dawn',      target:10,  unit:'个清晨', tier:2, condition:'在06:00—08:00时段，至少10个不同日期发送消息'},
  {id:'knowledge12',  legacyIds:['knowledge20', 'knowledge10'], ic:'📖', name:'知识智者', desc:'阅读12篇不同的心理科普', metric:'knowledge', target:12, unit:'篇', tier:2, condition:'阅读12篇不同的心理科普文章'},
  {id:'breathe20',    legacyIds:['breathe30'],ic:'🌬️', name:'呼吸宗师',   desc:'完成20次呼吸练习',      metric:'breathe',   target:20,  unit:'次',     tier:2, condition:'完整完成20次呼吸练习'},
  {id:'chat120',      legacyIds:['chat100'],  ic:'💌', name:'知心挚友',   desc:'发送120条聊天消息',     metric:'chat',      target:120, unit:'条',     tier:2, condition:'累计发送120条聊天消息'},
];

const LEGACY_BADGE_IDS = Object.fromEntries(
  BADGES.flatMap(badge => (badge.legacyIds || []).map(oldId => [oldId, badge.id]))
);
export function normalizeBadgeId(id) {
  return LEGACY_BADGE_IDS[id] || id;
}

export const TREE_STAGES = [
  {min:0,   emoji:'🌰', label:'一颗种子', hint:'开始你的自我关怀之旅吧'},
  {min:20,  emoji:'🌱', label:'小芽初露', hint:'正在慢慢成长中'},
  {min:50,  emoji:'🪴', label:'嫩叶舒展', hint:'你已经在路上了'},
  {min:90,  emoji:'🌿', label:'枝繁叶茂', hint:'坚持带来了明显的成长'},
  {min:140, emoji:'🌳', label:'茁壮大树', hint:'你已经走了很远'},
  {min:200, emoji:'🌸', label:'繁花盛开', hint:'你的内心花园如此美丽'},
];

export function createAchievementService({storage, notifyBadge}) {
function getBadgeMetric(badge, stats, moodStreak) {
  switch (badge.metric) {
    case 'quiz': return stats.quizKeys.length;
    case 'knowledge': return stats.knowledgeKeys.length;
    case 'mood': return moodStreak;
    case 'night': return stats.nightDays.length;
    case 'dawn': return stats.dawnDays.length;
    case 'breathe': return stats.breatheCount;
    case 'chat': return stats.chatCount;
    default: return 0;
  }
}
function evaluateBadgeValidity(stats, moodStreak) {
  return Object.fromEntries(BADGES.map(badge => [badge.id, getBadgeMetric(badge, stats, moodStreak) >= badge.target]));
}
function getLocalDayKey(date=new Date()) {
  const y=date.getFullYear();
  const m=String(date.getMonth()+1).padStart(2,'0');
  const d=String(date.getDate()).padStart(2,'0');
  return `${y}-${m}-${d}`;
}
function parseDayKey(value) {
  if(!value) return null;
  const match=String(value).match(/^(\d{4})\D(\d{1,2})\D(\d{1,2})/);
  if(!match) return null;
  return `${match[1]}-${match[2].padStart(2,'0')}-${match[3].padStart(2,'0')}`;
}
function loadAchievements() {
  try {
    const ach=JSON.parse(storage.getItem('lx_ach')||'{}');
    const previousRulesVersion=Number(ach.badgeRulesVersion)||0;
    if(ach.badgeRulesVersion!==BADGE_RULES_VERSION) {
      const events=Array.isArray(ach.events)?ach.events:[];
      const profile=(()=>{try{return JSON.parse(storage.getItem('lx_profile')||'{}');}catch{return {};}})();
      const profileTests=(Array.isArray(profile.testHistory)?profile.testHistory:[]).filter(item=>item&&typeof item==='object');
      for(let i=events.length-1;i>=0;i--)if(events[i]?.type==='quiz'&&String(events[i].key||'').startsWith('legacy:'))events.splice(i,1);
      profileTests.forEach(item=>{
        const key=item.testId||item.testName;
        if(!key) return;
        if(!events.some(e=>e.type==='quiz'&&e.key===key))events.push({type:'quiz',key,date:parseDayKey(item.date)||getLocalDayKey(),hour:12});
      });
      const stats=computeAchievementStats(events,ach.stats);
      const quizCount=stats.quizKeys.length;
      const moodStreak=getCurrentMoodStreak(events);
      const valid=evaluateBadgeValidity(stats,moodStreak);
      const migrated=(Array.isArray(ach.badges)?ach.badges:[]).map(normalizeBadgeId);
      ach.badges=[...new Set([...migrated.filter(id=>valid[id]),...Object.entries(valid).filter(([,earned])=>earned).map(([id])=>id)])];
      // Earlier versions used unverifiable click points; v4 already stored corrected points.
      if(previousRulesVersion<4) {
        const perDay={};
        events.forEach(e=>{const day=e.date||'unknown';perDay[day]=perDay[day]||{chat:0,breathe:0,mood:0};if(perDay[day][e.type]!==undefined)perDay[day][e.type]++;});
        const dailyPoints=Object.values(perDay).reduce((sum,d)=>sum+Math.min(5,d.chat)+Math.min(2,d.breathe)*2+(d.mood?2:0),0);
        ach.points=dailyPoints+quizCount*4;
      } else {
        ach.points=Number.isFinite(ach.points)?ach.points:0;
      }
      ach.events=events;
      ach.stats=stats;
      ach.moodStreak=moodStreak;
      ach.badgeRulesVersion=BADGE_RULES_VERSION;
      storage.setItem('lx_ach',JSON.stringify(ach));
    } else {
      ach.events=Array.isArray(ach.events)?ach.events:[];
      ach.stats=computeAchievementStats(ach.events,ach.stats);
    }
    return ach;
  } catch{return {};}
}
function saveAchievements(ach) {
  try { storage.setItem('lx_ach', JSON.stringify(ach)); } catch{}
}

function computeAchievementStats(events=[], previous={}) {
  const list=Array.isArray(events)?events:[];
  const unique=(oldValues,newValues)=>[...new Set([...(Array.isArray(oldValues)?oldValues:[]),...newValues].filter(value=>value!==null&&value!==undefined&&value!=='').map(String))];
  return {
    quizKeys:unique(previous.quizKeys,list.filter(e=>e.type==='quiz'&&e.key&&!String(e.key).startsWith('legacy:')).map(e=>e.key)),
    knowledgeKeys:unique(previous.knowledgeKeys,list.filter(e=>e.type==='knowledge'&&e.key&&!String(e.key).startsWith('legacy:')).map(e=>e.key)),
    chatCount:Math.max(Number(previous.chatCount)||0,list.filter(e=>e.type==='chat').length),
    breatheCount:Math.max(Number(previous.breatheCount)||0,list.filter(e=>e.type==='breathe').length),
    nightDays:unique(previous.nightDays,list.filter(e=>e.type==='chat'&&(e.hour>=22||e.hour<6)).map(e=>e.date)),
    dawnDays:unique(previous.dawnDays,list.filter(e=>e.type==='chat'&&e.hour>=6&&e.hour<8).map(e=>e.date))
  };
}

function getCurrentMoodStreak(events) {
  const dates=[...new Set((events||[]).filter(e=>e.type==='mood').map(e=>e.date))].sort().reverse();
  if(!dates.length) return 0;
  const today=getLocalDayKey();
  const yesterdayDate=new Date();yesterdayDate.setDate(yesterdayDate.getDate()-1);
  const yesterday=getLocalDayKey(yesterdayDate);
  if(dates[0]!==today && dates[0]!==yesterday) return 0;
  let streak=1;
  let cursor=new Date(dates[0]+'T12:00:00');
  for(let i=1;i<dates.length;i++){
    cursor.setDate(cursor.getDate()-1);
    if(dates[i]!==getLocalDayKey(cursor)) break;
    streak++;
  }
  return streak;
}

function trackAction(type, key='') {
  const ach=loadAchievements();
  ach.events=Array.isArray(ach.events)?ach.events:[];
  ach.stats=computeAchievementStats(ach.events,ach.stats);
  const now=new Date();
  const today=getLocalDayKey(now);
  const todayEvents=ach.events.filter(e=>e.date===today);

  // 测试和科普按“不同内容”计数，反复打开同一内容不能刷进度。
  const knownKeys=type==='quiz'?ach.stats.quizKeys:(type==='knowledge'?ach.stats.knowledgeKeys:[]);
  if((type==='quiz'||type==='knowledge') && (!key || knownKeys.includes(String(key)))) return false;
  // 每日记录、练习和聊天设置合理上限，避免短时间重复操作刷分。
  if(type==='mood' && todayEvents.some(e=>e.type==='mood')) return false;
  if(type==='chat' && todayEvents.filter(e=>e.type==='chat').length>=10) return false;
  if(type==='breathe' && todayEvents.filter(e=>e.type==='breathe').length>=2) return false;

  const event={type,date:today,hour:now.getHours()};
  if(key) event.key=key;
  ach.events.push(event);
  ach.stats=computeAchievementStats(ach.events,ach.stats);
  if(ach.events.length>2000)ach.events.splice(0,ach.events.length-2000);

  // 成长积分按行为价值分配；聊天每日最多计5分，避免刷屏。
  const todayChatCount=todayEvents.filter(e=>e.type==='chat').length;
  const pointValues={mood:2,quiz:4,knowledge:1,breathe:2,chat:1};
  ach.points=(ach.points||0)+(type==='chat'?(todayChatCount<5?1:0):(pointValues[type]||0));

  ach.moodStreak=getCurrentMoodStreak(ach.events);
  ach.badges=Array.isArray(ach.badges)?ach.badges.map(normalizeBadgeId):[];
  const checks=evaluateBadgeValidity(ach.stats,ach.moodStreak);
  Object.entries(checks).forEach(([id,ok])=>{
    if(ok&&!ach.badges.includes(id)){ach.badges.push(id);notifyBadge(id);}
  });
  // 必须写回当前规则版本号；写回旧值会让下一次 loadAchievements 重新进入迁移分支。
  ach.badgeRulesVersion=BADGE_RULES_VERSION;
  saveAchievements(ach);
  return true;
}

// 用户删除本地记录（测评/心情/聊天等）后调用：从剩余事件重算统计，并撤销已不成立的徽章。
function reconcileAfterDeletion(filterEvents) {
  const ach=loadAchievements();
  const events=Array.isArray(ach.events)?ach.events:[];
  ach.events=typeof filterEvents==='function'?events.filter(filterEvents):events;
  ach.stats=computeAchievementStats(ach.events,{});
  ach.moodStreak=getCurrentMoodStreak(ach.events);
  const valid=evaluateBadgeValidity(ach.stats,ach.moodStreak);
  ach.badges=(Array.isArray(ach.badges)?ach.badges.map(normalizeBadgeId):[]).filter(id=>valid[id]===undefined?true:valid[id]);
  ach.badgeRulesVersion=BADGE_RULES_VERSION;
  saveAchievements(ach);
  return ach;
}

function getBadgeProgress(id, ach) {
  const badge=BADGES.find(item=>item.id===normalizeBadgeId(id));
  if(!badge) return {current:0,target:1,unit:''};
  const events=ach.events||[];
  const stats=computeAchievementStats(events,ach.stats);
  const moodStreak=getCurrentMoodStreak(events);
  return {current:getBadgeMetric(badge,stats,moodStreak),target:badge.target,unit:badge.unit};
}

function getTreeStage() {
  const pts = loadAchievements().points || 0;
  let stage = TREE_STAGES[0];
  for (const s of TREE_STAGES) { if (pts >= s.min) stage = s; }
  return {pts, ...stage};
}

  return {loadAchievements, saveAchievements, getLocalDayKey, getCurrentMoodStreak, trackAction, getBadgeProgress, getTreeStage, reconcileAfterDeletion};
}
