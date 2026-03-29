// 颜色推荐算法

interface HSL {
  h: number;
  s: number;
  l: number;
}

interface RGB {
  r: number;
  g: number;
  b: number;
}

// 转换工具函数
export function hexToHsl(hex: string): HSL | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return null;

  const r = parseInt(result[1], 16) / 255;
    const g = parseInt(result[2], 16) / 255;
    const b = parseInt(result[3], 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h *= 60;
  }

  return { h, s: s * 100, l: l * 100 };
}

export function hslToHex(h: number, s: number, l: number): string {
  s /= 100;
  l /= 100;

  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const color = l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    return Math.round(255 * color).toString(16).padStart(2, '0');
  };

  return `#${f(0)}${f(8)}${f(4)}`;
}

export function hexToRgb(hex: string): RGB | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return null;

  return {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  };
}

// 计算颜色亮度
export function getColorBrightness(hex: string): number {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0;
  return (rgb.r * 299 + rgb.g * 587 + rgb.b * 114) / 1000;
}

// 计算颜色对比度
export function getContrastRatio(color1: string, color2: string): number {
  const brightness1 = getColorBrightness(color1) + 0.05;
  const brightness2 = getColorBrightness(color2) + 0.05;
  return Math.max(brightness1, brightness2) / Math.min(brightness1, brightness2);
}

// 颜色推荐算法
export function generateRecommendedColors(baseColor: string, count: number = 3): string[] {
  const hsl = hexToHsl(baseColor);
  if (!hsl) return [];

  const recommendations: string[] = [];

  // 1. 互补色
  const complementaryHue = (hsl.h + 180) % 360;
  recommendations.push(hslToHex(complementaryHue, hsl.s, hsl.l));

  // 2. 分裂互补色
  const splitComplementaryHue1 = (hsl.h + 150) % 360;
  const splitComplementaryHue2 = (hsl.h + 210) % 360;
  recommendations.push(hslToHex(splitComplementaryHue1, hsl.s, hsl.l));
  recommendations.push(hslToHex(splitComplementaryHue2, hsl.s, hsl.l));

  // 3. 三角色
  const triadicHue1 = (hsl.h + 120) % 360;
  const triadicHue2 = (hsl.h + 240) % 360;
  recommendations.push(hslToHex(triadicHue1, hsl.s, hsl.l));
  recommendations.push(hslToHex(triadicHue2, hsl.s, hsl.l));

  // 4. 类比色
  const analogousHue1 = (hsl.h + 30) % 360;
  const analogousHue2 = (hsl.h - 30 + 360) % 360;
  recommendations.push(hslToHex(analogousHue1, hsl.s, hsl.l));
  recommendations.push(hslToHex(analogousHue2, hsl.s, hsl.l));

  // 5. 单色系变体
  recommendations.push(hslToHex(hsl.h, hsl.s, Math.min(100, hsl.l + 20)));
  recommendations.push(hslToHex(hsl.h, hsl.s, Math.max(0, hsl.l - 20)));
  recommendations.push(hslToHex(hsl.h, Math.min(100, hsl.s + 20), hsl.l));
  recommendations.push(hslToHex(hsl.h, Math.max(0, hsl.s - 20), hsl.l));

  // 去重并排序（基于对比度）
  const uniqueColors = [...new Set(recommendations)].filter(color => color !== baseColor);
  uniqueColors.sort((a, b) => getContrastRatio(baseColor, b) - getContrastRatio(baseColor, a));

  // 返回指定数量的推荐颜色
  return uniqueColors.slice(0, count);
}

// 生成完整的颜色方案
export function generateColorScheme(baseColor: string): string[] {
  const primary = baseColor;
  const secondary = generateRecommendedColors(baseColor, 1)[0] || '#000000';
  const accent = generateRecommendedColors(baseColor, 2)[1] || '#000000';
  const light = hslToHex(hexToHsl(baseColor)?.h || 0, 10, 90);
  const dark = hslToHex(hexToHsl(baseColor)?.h || 0, 20, 20);

  return [primary, secondary, accent, light, dark];
}