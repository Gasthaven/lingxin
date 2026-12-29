import { TREE_STAGES } from './service.js';

export function buildGrowthStageIllustration(stage, size=82) {
  const stageArt = [
    '<path d="M14 70 Q48 66 82 70 M18 74 Q48 71 78 74" fill="none" stroke="#A98A69" stroke-width="2.4" stroke-linecap="round"/><path d="M48 48 C35 51 34 64 47 66 C60 66 61 53 48 48Z" fill="#C78B52" stroke="#8D613D" stroke-width="2.2"/><path d="M42 55 Q48 51 54 56" fill="none" stroke="#E9C18D" stroke-width="2" stroke-linecap="round"/>',
    '<path d="M14 72 Q48 68 82 72" fill="none" stroke="#A98A69" stroke-width="2.4" stroke-linecap="round"/><path d="M48 69 Q47 52 49 34" fill="none" stroke="#668B62" stroke-width="3" stroke-linecap="round"/><path d="M48 48 C36 48 27 40 29 31 C39 30 48 36 48 48Z" fill="#A8C58D" stroke="#668B62" stroke-width="2"/><path d="M49 40 C50 28 61 22 70 26 C70 37 61 44 49 40Z" fill="#C2D5A5" stroke="#668B62" stroke-width="2"/><path d="M33 34 Q40 38 46 45 M66 29 Q58 33 52 38" fill="none" stroke="#78966C" stroke-width="1.5" stroke-linecap="round"/>',
    '<path d="M48 56 L48 26 M48 43 Q35 29 27 35 Q29 47 48 48 M48 36 Q57 20 69 25 Q68 39 48 42 M48 52 Q59 39 66 45 Q63 56 48 57" fill="#B7CE9C" stroke="#668B62" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M48 57 L48 63" stroke="#668B62" stroke-width="2.5"/><path d="M29 61 Q48 65 67 61 L62 82 Q48 87 34 82Z" fill="#DDAE8B" stroke="#A8785E" stroke-width="2.2"/><path d="M27 60 Q48 64 69 60 L67 66 Q48 71 29 66Z" fill="#EBC6A7" stroke="#A8785E" stroke-width="2"/>',
    '<path d="M48 72 Q47 55 49 39 M48 58 Q34 49 29 39 M49 54 Q62 44 68 34 M48 64 Q35 60 27 54 M49 62 Q62 57 72 50" fill="none" stroke="#668B62" stroke-width="3" stroke-linecap="round"/><path d="M29 39 C17 36 18 22 31 21 C35 10 52 13 54 25 C66 17 78 27 70 39 C82 48 70 59 59 53 C48 65 34 57 35 49 C24 53 18 46 29 39Z" fill="#B9CE9E" stroke="#668B62" stroke-width="2.2"/><path d="M29 35 Q38 29 44 34 M53 26 Q59 32 66 29 M38 47 Q47 42 54 47 M58 48 Q64 43 69 45" fill="none" stroke="#829E72" stroke-width="1.6" stroke-linecap="round"/>',
    '<path d="M43 76 Q47 58 45 42 M53 76 Q49 57 53 42 M46 57 L31 42 M52 54 L66 38" fill="none" stroke="#9B704F" stroke-width="5" stroke-linecap="round"/><path d="M22 42 C12 33 20 20 32 22 C34 9 51 8 56 20 C69 12 82 25 73 37 C83 49 68 58 57 51 C46 62 31 57 31 49 C20 53 14 48 22 42Z" fill="#AFC797" stroke="#668B62" stroke-width="2.4"/><path d="M28 32 Q38 26 45 31 M49 20 Q58 25 66 22 M35 46 Q46 39 55 45 M59 43 Q66 37 72 39" fill="none" stroke="#7E9B6C" stroke-width="1.8" stroke-linecap="round"/>',
    '<path d="M43 77 Q47 59 45 43 M53 77 Q49 58 53 43 M46 58 L31 43 M52 55 L66 39" fill="none" stroke="#9B704F" stroke-width="5" stroke-linecap="round"/><path d="M21 43 C12 33 20 20 32 22 C34 9 51 8 56 20 C69 12 82 25 73 37 C83 49 68 58 57 51 C46 62 31 57 31 49 C20 54 14 48 21 43Z" fill="#B7C99C" stroke="#668B62" stroke-width="2.4"/><g fill="#F1C4C2" stroke="#B97D7B" stroke-width="1.4"><circle cx="31" cy="28" r="4.2"/><circle cx="27" cy="24" r="3.6"/><circle cx="35" cy="23" r="3.6"/><circle cx="35" cy="31" r="3.6"/><circle cx="27" cy="32" r="3.6"/><circle cx="62" cy="31" r="4.2"/><circle cx="58" cy="27" r="3.6"/><circle cx="66" cy="26" r="3.6"/><circle cx="66" cy="34" r="3.6"/><circle cx="58" cy="35" r="3.6"/><circle cx="47" cy="43" r="4.2"/><circle cx="43" cy="39" r="3.6"/><circle cx="51" cy="38" r="3.6"/><circle cx="51" cy="46" r="3.6"/><circle cx="43" cy="47" r="3.6"/></g><g fill="#D9A84F"><circle cx="31" cy="28" r="2"/><circle cx="62" cy="31" r="2"/><circle cx="47" cy="43" r="2"/></g>'
  ];
  // 阶段阈值统一来自 TREE_STAGES，避免与徽章/成长树逻辑各写一份。
  let index = 0;
  for (let i = 0; i < TREE_STAGES.length; i++) { if ((stage?.min ?? 0) >= TREE_STAGES[i].min) index = i; }
  index = Math.min(index, stageArt.length - 1);
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 96 96');
  svg.setAttribute('width',String(size));
  svg.setAttribute('height',String(size));
  svg.setAttribute('role','img');
  svg.setAttribute('aria-label',stage.label);
  svg.style.display='block';
  svg.style.margin='0 auto 8px';
  svg.style.overflow='visible';
  svg.innerHTML = stageArt[index];
  return svg;
}
