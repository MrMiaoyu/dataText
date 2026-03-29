// 颜色推荐算法 - 基于色彩理论

export interface HSL {
  h: number;
  s: number;
  l: number;
}

export interface RGB {
  r: number;
  g: number;
  b: number;
}

export interface ColorScheme {
  primary: string;
  secondary: string;
  accent: string;
  harmony: string;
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

// 计算颜色亮度 (0-255)
export function getColorBrightness(hex: string): number {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0;
  return (rgb.r * 299 + rgb.g * 587 + rgb.b * 114) / 1000;
}

// 计算颜色对比度 (WCAG标准)
export function getContrastRatio(color1: string, color2: string): number {
  const brightness1 = getColorBrightness(color1) + 0.05;
  const brightness2 = getColorBrightness(color2) + 0.05;
  return Math.max(brightness1, brightness2) / Math.min(brightness1, brightness2);
}

// 计算颜色距离 (欧几里得距离)
export function getColorDistance(color1: string, color2: string): number {
  const rgb1 = hexToRgb(color1);
  const rgb2 = hexToRgb(color2);
  if (!rgb1 || !rgb2) return 0;

  return Math.sqrt(
    Math.pow(rgb1.r - rgb2.r, 2) +
    Math.pow(rgb1.g - rgb2.g, 2) +
    Math.pow(rgb1.b - rgb2.b, 2)
  );
}

// 计算色相环上的距离
export function getHueDistance(hue1: number, hue2: number): number {
  const diff = Math.abs(hue1 - hue2);
  return Math.min(diff, 360 - diff);
}

// 互补色 (Complementary) - 色轮上相对的颜色
export function getComplementaryColor(baseColor: string): string {
  const hsl = hexToHsl(baseColor);
  if (!hsl) return '#000000';
  const complementaryHue = (hsl.h + 180) % 360;
  return hslToHex(complementaryHue, hsl.s, hsl.l);
}

// 分裂互补色 (Split Complementary) - 互补色两侧的颜色
export function getSplitComplementaryColors(baseColor: string): [string, string] {
  const hsl = hexToHsl(baseColor);
  if (!hsl) return ['#000000', '#000000'];
  const hue1 = (hsl.h + 150) % 360;
  const hue2 = (hsl.h + 210) % 360;
  return [hslToHex(hue1, hsl.s, hsl.l), hslToHex(hue2, hsl.s, hsl.l)];
}

// 三角色 (Triadic) - 色轮上等距的三个颜色
export function getTriadicColors(baseColor: string): [string, string] {
  const hsl = hexToHsl(baseColor);
  if (!hsl) return ['#000000', '#000000'];
  const hue1 = (hsl.h + 120) % 360;
  const hue2 = (hsl.h + 240) % 360;
  return [hslToHex(hue1, hsl.s, hsl.l), hslToHex(hue2, hsl.s, hsl.l)];
}

// 四角色 (Tetradic/Double Split Complementary) - 两组互补色
export function getTetradicColors(baseColor: string): [string, string, string] {
  const hsl = hexToHsl(baseColor);
  if (!hsl) return ['#000000', '#000000', '#000000'];
  const hue1 = (hsl.h + 90) % 360;
  const hue2 = (hsl.h + 180) % 360;
  const hue3 = (hsl.h + 270) % 360;
  return [
    hslToHex(hue1, hsl.s, hsl.l),
    hslToHex(hue2, hsl.s, hsl.l),
    hslToHex(hue3, hsl.s, hsl.l)
  ];
}

// 类比色 (Analogous) - 色轮上相邻的颜色
export function getAnalogousColors(baseColor: string): [string, string] {
  const hsl = hexToHsl(baseColor);
  if (!hsl) return ['#000000', '#000000'];
  const hue1 = (hsl.h + 30) % 360;
  const hue2 = (hsl.h - 30 + 360) % 360;
  return [hslToHex(hue1, hsl.s, hsl.l), hslToHex(hue2, hsl.s, hsl.l)];
}

// 单色系 (Monochromatic) - 相同色相，不同明度/饱和度
export function getMonochromaticColors(baseColor: string): string[] {
  const hsl = hexToHsl(baseColor);
  if (!hsl) return [];

  const colors: string[] = [];
  // 生成不同明度的变体
  colors.push(hslToHex(hsl.h, hsl.s, Math.min(100, hsl.l + 30)));
  colors.push(hslToHex(hsl.h, hsl.s, Math.max(0, hsl.l - 30)));
  // 生成不同饱和度的变体
  colors.push(hslToHex(hsl.h, Math.min(100, hsl.s + 30), hsl.l));
  colors.push(hslToHex(hsl.h, Math.max(0, hsl.s - 30), hsl.l));

  return colors;
}

// 计算颜色和谐度分数 (0-100)
export function calculateHarmonyScore(colors: string[]): number {
  if (colors.length < 2) return 0;

  let totalScore = 0;
  let comparisons = 0;

  for (let i = 0; i < colors.length; i++) {
    for (let j = i + 1; j < colors.length; j++) {
      const hsl1 = hexToHsl(colors[i]);
      const hsl2 = hexToHsl(colors[j]);
      if (!hsl1 || !hsl2) continue;

      const hueDistance = getHueDistance(hsl1.h, hsl2.h);
      const contrast = getContrastRatio(colors[i], colors[j]);

      // 基于色彩理论的和谐度评分
      let score = 0;
      // 互补色 (180度) 获得高分
      if (Math.abs(hueDistance - 180) < 15) score += 40;
      // 三角色 (120度) 获得高分
      else if (Math.abs(hueDistance - 120) < 15) score += 35;
      // 类比色 (30度) 获得中等分
      else if (hueDistance < 30) score += 25;
      // 分裂互补 (150-210度) 获得高分
      else if (hueDistance > 140 && hueDistance < 220) score += 30;

      // 对比度加分
      if (contrast > 4.5) score += 30;
      else if (contrast > 3) score += 20;
      else if (contrast > 1.5) score += 10;

      totalScore += Math.min(score, 100);
      comparisons++;
    }
  }

  return comparisons > 0 ? Math.round(totalScore / comparisons) : 0;
}

// 生成推荐的颜色方案 - 双色彩模式
export function generateRecommendedColorPair(baseColor: string): ColorScheme {
  const hsl = hexToHsl(baseColor);
  if (!hsl) {
    return {
      primary: baseColor,
      secondary: '#000000',
      accent: '#FFFFFF',
      harmony: 'complementary'
    };
  }

  // 获取各种和谐配色
  const complementary = getComplementaryColor(baseColor);
  const [split1, split2] = getSplitComplementaryColors(baseColor);
  const [triadic1, triadic2] = getTriadicColors(baseColor);
  const [analogous1, analogous2] = getAnalogousColors(baseColor);

  // 评估每种配色方案的和谐度
  const schemes = [
    { name: 'complementary', colors: [baseColor, complementary] },
    { name: 'split-complementary', colors: [baseColor, split1] },
    { name: 'split-complementary-2', colors: [baseColor, split2] },
    { name: 'triadic', colors: [baseColor, triadic1] },
    { name: 'triadic-2', colors: [baseColor, triadic2] },
    { name: 'analogous', colors: [baseColor, analogous1] },
    { name: 'analogous-2', colors: [baseColor, analogous2] }
  ];

  // 选择和谐度最高的方案
  let bestScheme = schemes[0];
  let bestScore = 0;

  for (const scheme of schemes) {
    const score = calculateHarmonyScore(scheme.colors);
    if (score > bestScore) {
      bestScore = score;
      bestScheme = scheme;
    }
  }

  // 生成强调色 (基于主色的单色系变体)
  const accent = hslToHex(hsl.h, Math.min(100, hsl.s + 20), Math.min(100, hsl.l + 20));

  return {
    primary: baseColor,
    secondary: bestScheme.colors[1],
    accent: accent,
    harmony: bestScheme.name
  };
}

// 生成多个推荐选项供用户选择
export function generateColorRecommendations(baseColor: string): ColorScheme[] {
  const hsl = hexToHsl(baseColor);
  if (!hsl) return [];

  const recommendations: ColorScheme[] = [];

  // 1. 互补色方案
  recommendations.push({
    primary: baseColor,
    secondary: getComplementaryColor(baseColor),
    accent: hslToHex(hsl.h, Math.min(100, hsl.s + 20), Math.min(100, hsl.l + 20)),
    harmony: 'complementary'
  });

  // 2. 分裂互补色方案
  const [split1, split2] = getSplitComplementaryColors(baseColor);
  recommendations.push({
    primary: baseColor,
    secondary: split1,
    accent: split2,
    harmony: 'split-complementary'
  });

  // 3. 三角色方案
  const [triadic1] = getTriadicColors(baseColor);
  recommendations.push({
    primary: baseColor,
    secondary: triadic1,
    accent: hslToHex((hsl.h + 240) % 360, hsl.s, hsl.l),
    harmony: 'triadic'
  });

  // 4. 类比色方案
  const [analogous1] = getAnalogousColors(baseColor);
  recommendations.push({
    primary: baseColor,
    secondary: analogous1,
    accent: hslToHex(hsl.h, Math.max(0, hsl.s - 20), Math.min(100, hsl.l + 30)),
    harmony: 'analogous'
  });

  // 5. 单色系方案
  recommendations.push({
    primary: baseColor,
    secondary: hslToHex(hsl.h, hsl.s, Math.min(100, hsl.l + 25)),
    accent: hslToHex(hsl.h, hsl.s, Math.max(0, hsl.l - 25)),
    harmony: 'monochromatic'
  });

  // 按和谐度排序
  return recommendations.sort((a, b) => {
    const scoreA = calculateHarmonyScore([a.primary, a.secondary]);
    const scoreB = calculateHarmonyScore([b.primary, b.secondary]);
    return scoreB - scoreA;
  });
}

// 获取和谐度名称的中文翻译
export function getHarmonyName(harmony: string): string {
  const names: Record<string, string> = {
    'complementary': '互补色',
    'split-complementary': '分裂互补色',
    'split-complementary-2': '分裂互补色 (变体)',
    'triadic': '三角色',
    'triadic-2': '三角色 (变体)',
    'analogous': '类比色',
    'analogous-2': '类比色 (变体)',
    'monochromatic': '单色系',
    'tetradic': '四角色'
  };
  return names[harmony] || harmony;
}

// 获取和谐度描述
export function getHarmonyDescription(harmony: string): string {
  const descriptions: Record<string, string> = {
    'complementary': '色轮上相对的颜色，对比强烈，视觉冲击力大',
    'split-complementary': '互补色两侧的颜色，对比强烈但更加和谐',
    'triadic': '色轮上等距的三个颜色，平衡且丰富',
    'analogous': '色轮上相邻的颜色，和谐统一，过渡自然',
    'monochromatic': '相同色相的不同明度和饱和度，简洁优雅'
  };
  return descriptions[harmony] || '';
}
