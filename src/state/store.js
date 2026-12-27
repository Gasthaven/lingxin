// Centralized application state initialization and patch-based updates.
// Persisted values are read through the safe storage adapter; malformed JSON falls back safely.
function readJSON(storage, key, fallback) {
  try {
    const value = storage.getItem(key);
    return value == null ? fallback : JSON.parse(value);
  } catch {
    return fallback;
  }
}

export function createInitialState({ storage, createChatSessionId }) {
  const history = readJSON(storage, 'lx_chat_history', []);
  return {
    page: 'chat',
    darkMode: storage.getItem('lx_dark') === '1',
    quizActive: null, quizStep: 0, quizAns: {}, quizResult: null,
    chatMsgs: [{role:'ai', text:'想聊聊吗？'}],
    chatInput: '', chatLoading: false,
    chatStyle: storage.getItem('lx_style') || 'gentle',
    chatListening: false,
    showHistory: false,
    chatHistory: Array.isArray(history)
      ? history.map(item => ({...item, id:item.id ?? createChatSessionId()}))
      : [],
    chatSessionId: createChatSessionId(),
    returnTo: null,
    kDetail: null, kShowAll: false,
    moodSel: null, moodNote: '', moodSaved: false,
    moodDiaries: readJSON(storage, 'lx_d', []),
    activeRelax: null,
    breathPhase: null, breathCycle: 0,
    medStarted: false, medStep: 0,
    gratItems: ['', '', ''],
    doodleTool: 'pen', doodleColor: '#B07B3A', doodleSize: 6,
    gratSaved: readJSON(storage, 'lx_grat', []),
    userProfile: readJSON(storage, 'lx_profile', null),
    quizDraft: readJSON(storage, 'lx_quiz_draft', null)
  };
}

export function createAppStore(initialState) {
  const target = {...initialState};
  const listeners = new Set();
  // Consumers may read state directly, but all top-level writes must go through patch().
  const state = new Proxy(target, {
    set() { throw new TypeError('Application state is read-only; use appStore.patch().'); },
    deleteProperty() { throw new TypeError('Application state keys cannot be deleted.'); },
    defineProperty() { throw new TypeError('Application state keys cannot be redefined.'); }
  });

  function patch(updates) {
    if (!updates || typeof updates !== 'object' || Array.isArray(updates)) {
      throw new TypeError('State patch must be a plain object.');
    }
    const previous = {};
    for (const key of Object.keys(updates)) previous[key] = target[key];
    Object.assign(target, updates);
    for (const listener of listeners) listener(state, updates, previous);
    return state;
  }

  function subscribe(listener) {
    if (typeof listener !== 'function') throw new TypeError('State listener must be a function.');
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  return Object.freeze({state, patch, subscribe});
}
