// Safe storage adapter: browser privacy settings and storage quotas must not break app startup.
export const safeStorage=Object.freeze({
  getItem(key){try{const s=globalThis.localStorage;return s?s.getItem(String(key)):null;}catch{return null;}},
  setItem(key,value){try{const s=globalThis.localStorage;if(!s)return false;s.setItem(String(key),String(value));return true;}catch{return false;}},
  removeItem(key){try{const s=globalThis.localStorage;if(!s)return false;s.removeItem(String(key));return true;}catch{return false;}}
});
