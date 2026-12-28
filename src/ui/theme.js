const LIGHT = {
  bg:'#F5F2EE', card:'#fff', border:'#EDE9E3', hoverBg:'#F5F2EE',
  txt:'#2C2C2C', sub:'#888', light:'#bbb',
  safetyBg:'#FFF7F1', safetyBorder:'#D99A75', safetyTitle:'#8A442B', safetyText:'#654B40', safetySub:'#80695E',
  brown:'#B07B3A', brownL:'#F0E4CC',
  green:'#3D6B5A', greenL:'#D4E8DF',
  rose:'#8B5A5A'
};
const DARK = {
  bg:'#1A1A1E', card:'#26262C', border:'#38383F', hoverBg:'#34343B',
  txt:'#EFEFEF', sub:'#999', light:'#555',
  safetyBg:'#3A2320', safetyBorder:'#7C5546', safetyTitle:'#F2B8A6', safetyText:'#F5ECE8', safetySub:'#D9B9AE',
  brown:'#C8894A', brownL:'#2E2014',
  green:'#4A8A70', greenL:'#1A2E28',
  rose:'#A07070'
};
export const THEME_GRADIENTS = Object.freeze({
  G_BROWN:'linear-gradient(135deg,#C8894A,#A06830)',
  G_GREEN:'linear-gradient(135deg,#4A7A68,#2E5A48)',
  G_ROSE:'linear-gradient(135deg,#A06868,#7A4848)',
  G_PURPLE:'linear-gradient(135deg,#C8A0C0,#8870A8,#6858A0)'
});
export function createThemeColors(getDarkMode) {
  return new Proxy({}, {
    get(_target,key) {
      return (getDarkMode() ? DARK : LIGHT)[key];
    }
  });
}
