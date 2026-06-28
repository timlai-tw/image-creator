export interface PromptTemplate {
  name: string;
  prompt: string;
  styles: string[];
}

export interface StyleGroup {
  category: string;
  tags: string[];
}

const dictionaries: Record<string, string[]> = {
  光線: ['斜射晨光', '雨後反光', '柔霧漫射', '低角度夕照'],
  材質: ['磨砂玻璃', '手作陶土', '拉絲金屬', '棉麻織紋'],
  場景: ['寧靜巷弄', '半開放展廳', '山谷湖畔', '未來車站']
};

export const templates: PromptTemplate[] = [
  { name: '晨光咖啡館', prompt: '晨光穿透的石材咖啡館，奶泡紋理與杯緣蒸氣清晰可見，近距離拍攝', styles: ['寫實', '柔和光', '溫暖', '特寫'] },
  { name: '雲端浮島', prompt: '雲海之上懸停著碎片群島與水幕，廣角視野，柔光暈染', styles: ['奇幻', '夢幻', '廣角', '柔和光'] },
  { name: '童話氣球遊行', prompt: '童話城市的氣球遊行，小朋友在空中揮手，甜美柔彩', styles: ['繪本', '可愛', '粉彩', '夢幻'] },
  { name: '水彩山嵐湖', prompt: '山嵐繚繞的湖面與松林倒影，水彩暈染層次細膩', styles: ['水彩', '自然', '安靜', '低彩度'] },
  { name: '像素霓虹街機', prompt: '8-bit 霓虹遊戲廳走道，雨後水漬倒影，速度感強', styles: ['像素風', '霓虹', '活力', '賽博朋克'] },
  { name: '3D 爆炸結構', prompt: '金屬質感智慧手錶剖面展開示意，結構清晰', styles: ['3D', '金屬感', '概念藝術', '乾淨'] },
  { name: '電影感追逐', prompt: '未來城市磁浮列車高速穿梭追逐，強烈光影對比', styles: ['電影感', '高對比', '未來感', '長焦'] },
  { name: '復古旅行海報', prompt: '復古旅行海報，手繪字體與色塊構成，復古紙張紋理', styles: ['插畫', '復古', '紙質感', '平面'] },
  { name: '玻璃未來展廳', prompt: '全玻璃展廳展示科技裝置，空間極簡、線條精準', styles: ['寫實', '玻璃感', '極簡', '未來感'] },
  { name: '陶瓷茶具特寫', prompt: '手作陶瓷茶杯特寫，光澤質感與手作紋理清晰', styles: ['寫實', '陶瓷感', '微距', '特寫'] },
  { name: '布料質感時裝', prompt: '層疊布料的時裝造型，材質細節明顯，背景純色', styles: ['棚拍', '布料感', '乾淨', '特寫'] },
  { name: '紙雕城市模型', prompt: '紙雕街區模型，幾何建築層次分明，光影細緻', styles: ['紙質感', '概念藝術', '柔和光', '極簡'] }
];

export const styleGroups: StyleGroup[] = [
  { category: '畫風', tags: ['寫實', '插畫', '繪本', '水彩', '像素風', '3D', '電影感'] },
  { category: '情緒', tags: ['溫暖', '夢幻', '活力', '安靜', '可愛'] },
  { category: '光線', tags: ['柔和光', '棚拍', '黃金時刻', '霓虹', '高對比'] },
  { category: '色彩', tags: ['粉彩', '繽紛', '低彩度', '單色', '乾淨'] },
  { category: '構圖', tags: ['廣角', '特寫', '極簡', '平面', '史詩', '概念藝術'] },
  { category: '主題', tags: ['賽博朋克', '奇幻', '自然', '未來感', '復古'] },
  { category: '材質', tags: ['玻璃感', '金屬感', '紙質感', '布料感', '陶瓷感'] },
  { category: '鏡頭', tags: ['微距', '移軸', '散景', '長焦', '魚眼'] }
];

export function resolveTemplatePrompt(prompt: string): string {
  return prompt.replace(/\{\{(.+?)\}\}/g, (_, key: string) => {
    const words = dictionaries[key.trim()];
    if (!words?.length) return key;
    return words[Math.floor(Math.random() * words.length)];
  });
}

export function buildStructuredPrompt(subject: string, selectedStyles: string[], provider: string, aspectRatio?: string, imageSize?: string): string {
  const stylesByCategory = new Map(styleGroups.map(group => [group.category, group.tags]));
  const pick = (category: string) => selectedStyles.filter(style => stylesByCategory.get(category)?.includes(style));
  const payload: Record<string, unknown> = {
    主題: subject.trim(),
    環境: [...pick('主題'), ...pick('材質'), ...pick('構圖')],
    光影: [...pick('光線'), ...pick('色彩'), ...pick('鏡頭')],
    風格: [...pick('畫風'), ...pick('情緒')],
    權重: {
      主題: 1,
      環境: pick('主題').length + pick('材質').length + pick('構圖').length,
      光影: pick('光線').length + pick('色彩').length + pick('鏡頭').length,
      風格: pick('畫風').length + pick('情緒').length
    }
  };

  if (provider === 'gemini-api') {
    payload.AspectRatio = aspectRatio ?? '1:1';
    payload.Resolution = imageSize ?? '1K';
  }

  return JSON.stringify(payload, null, 2);
}
