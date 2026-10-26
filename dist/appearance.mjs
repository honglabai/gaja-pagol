export function stepFont(value,direction){const values=[1,1.15,1.3];let i=values.indexOf(value);if(i<0)i=0;return values[Math.min(2,Math.max(0,i+Math.sign(direction)))];}
export const showInstall=(standalone,installed)=>!standalone&&!installed;
