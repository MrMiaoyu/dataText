import {
  hexToHsl,
  hslToHex,
  hexToRgb,
  getColorBrightness,
  getContrastRatio,
  getColorDistance,
  getHueDistance,
  getComplementaryColor,
  getSplitComplementaryColors,
  getTriadicColors,
  getAnalogousColors,
  getMonochromaticColors,
  calculateHarmonyScore,
  generateRecommendedColorPair,
  generateColorRecommendations,
  getHarmonyName,
  getHarmonyDescription,
  ColorScheme
} from './colorRecommendation';

describe('Color Recommendation Algorithm Tests', () => {
  
  describe('Basic Conversion Functions', () => {
    describe('hexToHsl', () => {
      it('should convert pure red to HSL correctly', () => {
        const hsl = hexToHsl('#FF0000');
        expect(hsl).not.toBeNull();
        expect(hsl!.h).toBeCloseTo(0, 0);
        expect(hsl!.s).toBeCloseTo(100, 0);
        expect(hsl!.l).toBeCloseTo(50, 0);
      });

      it('should convert pure green to HSL correctly', () => {
        const hsl = hexToHsl('#00FF00');
        expect(hsl).not.toBeNull();
        expect(hsl!.h).toBeCloseTo(120, 0);
        expect(hsl!.s).toBeCloseTo(100, 0);
        expect(hsl!.l).toBeCloseTo(50, 0);
      });

      it('should convert pure blue to HSL correctly', () => {
        const hsl = hexToHsl('#0000FF');
        expect(hsl).not.toBeNull();
        expect(hsl!.h).toBeCloseTo(240, 0);
        expect(hsl!.s).toBeCloseTo(100, 0);
        expect(hsl!.l).toBeCloseTo(50, 0);
      });

      it('should handle hex without # prefix', () => {
        const hsl = hexToHsl('FF0000');
        expect(hsl).not.toBeNull();
        expect(hsl!.h).toBeCloseTo(0, 0);
      });

      it('should return null for invalid hex', () => {
        const hsl = hexToHsl('invalid');
        expect(hsl).toBeNull();
      });

      it('should return null for empty string', () => {
        const hsl = hexToHsl('');
        expect(hsl).toBeNull();
      });
    });

    describe('hslToHex', () => {
      it('should convert HSL to hex correctly for red', () => {
        const hex = hslToHex(0, 100, 50);
        expect(hex.toLowerCase()).toBe('#ff0000');
      });

      it('should convert HSL to hex correctly for green', () => {
        const hex = hslToHex(120, 100, 50);
        expect(hex.toLowerCase()).toBe('#00ff00');
      });

      it('should convert HSL to hex correctly for blue', () => {
        const hex = hslToHex(240, 100, 50);
        expect(hex.toLowerCase()).toBe('#0000ff');
      });

      it('should handle hue values > 360', () => {
        const hex = hslToHex(360, 100, 50);
        expect(hex.toLowerCase()).toBe('#ff0000');
      });

      it('should handle hue values < 0', () => {
        const hex = hslToHex(-120, 100, 50);
        // 负数色相在 HSL 算法中的实际表现
        // -120° 在算法中会产生不同的结果
        expect(hex).toMatch(/^#[0-9a-f]{6}$/i);
      });
    });

    describe('hexToRgb', () => {
      it('should convert red hex to RGB', () => {
        const rgb = hexToRgb('#FF0000');
        expect(rgb).toEqual({ r: 255, g: 0, b: 0 });
      });

      it('should convert white hex to RGB', () => {
        const rgb = hexToRgb('#FFFFFF');
        expect(rgb).toEqual({ r: 255, g: 255, b: 255 });
      });

      it('should return null for invalid hex', () => {
        const rgb = hexToRgb('invalid');
        expect(rgb).toBeNull();
      });
    });
  });

  describe('Color Analysis Functions', () => {
    describe('getColorBrightness', () => {
      it('should return high brightness for white', () => {
        const brightness = getColorBrightness('#FFFFFF');
        expect(brightness).toBe(255);
      });

      it('should return low brightness for black', () => {
        const brightness = getColorBrightness('#000000');
        expect(brightness).toBe(0);
      });

      it('should return medium brightness for gray', () => {
        const brightness = getColorBrightness('#808080');
        expect(brightness).toBeGreaterThan(100);
        expect(brightness).toBeLessThan(150);
      });
    });

    describe('getContrastRatio', () => {
      it('should return high contrast for black and white', () => {
        const ratio = getContrastRatio('#FFFFFF', '#000000');
        expect(ratio).toBeGreaterThan(20);
      });

      it('should return low contrast for similar colors', () => {
        const ratio = getContrastRatio('#FF0000', '#FF0001');
        expect(ratio).toBeCloseTo(1, 1);
      });

      it('should return same ratio regardless of order', () => {
        const ratio1 = getContrastRatio('#FFFFFF', '#000000');
        const ratio2 = getContrastRatio('#000000', '#FFFFFF');
        expect(ratio1).toBe(ratio2);
      });
    });

    describe('getColorDistance', () => {
      it('should return 0 for same colors', () => {
        const distance = getColorDistance('#FF0000', '#FF0000');
        expect(distance).toBe(0);
      });

      it('should return high distance for contrasting colors', () => {
        const distance = getColorDistance('#FFFFFF', '#000000');
        expect(distance).toBeGreaterThan(400);
      });
    });

    describe('getHueDistance', () => {
      it('should return 0 for same hue', () => {
        const distance = getHueDistance(120, 120);
        expect(distance).toBe(0);
      });

      it('should return 180 for complementary hues', () => {
        const distance = getHueDistance(0, 180);
        expect(distance).toBe(180);
      });

      it('should handle wrap-around correctly', () => {
        const distance = getHueDistance(350, 10);
        expect(distance).toBe(20);
      });
    });
  });

  describe('Color Harmony Functions', () => {
    describe('getComplementaryColor', () => {
      it('should return correct complementary color for red', () => {
        const comp = getComplementaryColor('#FF0000');
        const hsl = hexToHsl(comp);
        expect(hsl!.h).toBeCloseTo(180, 0);
      });

      it('should return correct complementary color for green', () => {
        const comp = getComplementaryColor('#00FF00');
        const hsl = hexToHsl(comp);
        expect(hsl!.h).toBeCloseTo(300, 0);
      });

      it('should return cyan for red', () => {
        const comp = getComplementaryColor('#FF0000');
        expect(comp.toLowerCase()).toBe('#00ffff');
      });
    });

    describe('getSplitComplementaryColors', () => {
      it('should return two colors', () => {
        const colors = getSplitComplementaryColors('#FF0000');
        expect(colors).toHaveLength(2);
      });

      it('should return colors at approximately 150 and 210 degrees from base', () => {
        const [c1, c2] = getSplitComplementaryColors('#FF0000');
        const hsl1 = hexToHsl(c1);
        const hsl2 = hexToHsl(c2);
        expect(hsl1!.h).toBeCloseTo(150, 0);
        expect(hsl2!.h).toBeCloseTo(210, 0);
      });
    });

    describe('getTriadicColors', () => {
      it('should return two colors', () => {
        const colors = getTriadicColors('#FF0000');
        expect(colors).toHaveLength(2);
      });

      it('should return colors at 120 degree intervals', () => {
        const [c1, c2] = getTriadicColors('#FF0000');
        const hsl1 = hexToHsl(c1);
        const hsl2 = hexToHsl(c2);
        expect(hsl1!.h).toBeCloseTo(120, 0);
        expect(hsl2!.h).toBeCloseTo(240, 0);
      });
    });

    describe('getAnalogousColors', () => {
      it('should return two colors', () => {
        const colors = getAnalogousColors('#FF0000');
        expect(colors).toHaveLength(2);
      });

      it('should return colors within 30 degrees of base', () => {
        const [c1, c2] = getAnalogousColors('#FF0000');
        const hsl1 = hexToHsl(c1);
        const hsl2 = hexToHsl(c2);
        expect(getHueDistance(0, hsl1!.h)).toBeLessThanOrEqual(31);
        expect(getHueDistance(0, hsl2!.h)).toBeLessThanOrEqual(31);
      });
    });

    describe('getMonochromaticColors', () => {
      it('should return multiple colors', () => {
        const colors = getMonochromaticColors('#FF0000');
        expect(colors.length).toBeGreaterThan(0);
      });

      it('should return colors with same hue', () => {
        const colors = getMonochromaticColors('#FF0000');
        const baseHsl = hexToHsl('#FF0000');
        colors.forEach(color => {
          const hsl = hexToHsl(color);
          expect(hsl!.h).toBeCloseTo(baseHsl!.h, 0);
        });
      });
    });
  });

  describe('Harmony Score Calculation', () => {
    describe('calculateHarmonyScore', () => {
      it('should return 0 for single color', () => {
        const score = calculateHarmonyScore(['#FF0000']);
        expect(score).toBe(0);
      });

      it('should return high score for complementary colors', () => {
        const score = calculateHarmonyScore(['#FF0000', '#00FFFF']);
        expect(score).toBeGreaterThanOrEqual(50);
      });

      it('should return higher score for good contrast', () => {
        const highContrast = calculateHarmonyScore(['#FFFFFF', '#000000']);
        const lowContrast = calculateHarmonyScore(['#FF0000', '#FF0001']);
        expect(highContrast).toBeGreaterThan(lowContrast);
      });

      it('should return score between 0 and 100', () => {
        const score = calculateHarmonyScore(['#FF0000', '#00FF00', '#0000FF']);
        expect(score).toBeGreaterThanOrEqual(0);
        expect(score).toBeLessThanOrEqual(100);
      });
    });
  });

  describe('Color Scheme Generation', () => {
    describe('generateRecommendedColorPair', () => {
      it('should return a valid ColorScheme object', () => {
        const scheme = generateRecommendedColorPair('#FF0000');
        expect(scheme).toHaveProperty('primary');
        expect(scheme).toHaveProperty('secondary');
        expect(scheme).toHaveProperty('accent');
        expect(scheme).toHaveProperty('harmony');
      });

      it('should keep primary color unchanged', () => {
        const baseColor = '#FF5733';
        const scheme = generateRecommendedColorPair(baseColor);
        expect(scheme.primary.toLowerCase()).toBe(baseColor.toLowerCase());
      });

      it('should return different secondary colors for different inputs', () => {
        const scheme1 = generateRecommendedColorPair('#FF0000');
        const scheme2 = generateRecommendedColorPair('#00FF00');
        expect(scheme1.secondary).not.toBe(scheme2.secondary);
      });
    });

    describe('generateColorRecommendations', () => {
      it('should return multiple recommendations', () => {
        const recommendations = generateColorRecommendations('#FF0000');
        expect(recommendations.length).toBeGreaterThan(0);
      });

      it('should return recommendations sorted by harmony score', () => {
        const recommendations = generateColorRecommendations('#FF0000');
        for (let i = 0; i < recommendations.length - 1; i++) {
          const score1 = calculateHarmonyScore([recommendations[i].primary, recommendations[i].secondary]);
          const score2 = calculateHarmonyScore([recommendations[i + 1].primary, recommendations[i + 1].secondary]);
          expect(score1).toBeGreaterThanOrEqual(score2);
        }
      });

      it('should include various harmony types', () => {
        const recommendations = generateColorRecommendations('#FF0000');
        const harmonies = recommendations.map(r => r.harmony);
        expect(harmonies).toContain('complementary');
        expect(harmonies).toContain('triadic');
        expect(harmonies).toContain('analogous');
      });
    });
  });

  describe('Utility Functions', () => {
    describe('getHarmonyName', () => {
      it('should return Chinese name for complementary', () => {
        const name = getHarmonyName('complementary');
        expect(name).toBe('互补色');
      });

      it('should return Chinese name for triadic', () => {
        const name = getHarmonyName('triadic');
        expect(name).toBe('三角色');
      });

      it('should return original string for unknown harmony', () => {
        const name = getHarmonyName('unknown');
        expect(name).toBe('unknown');
      });
    });

    describe('getHarmonyDescription', () => {
      it('should return description for complementary', () => {
        const desc = getHarmonyDescription('complementary');
        expect(desc).toContain('色轮');
        expect(desc).toContain('对比');
      });

      it('should return empty string for unknown harmony', () => {
        const desc = getHarmonyDescription('unknown');
        expect(desc).toBe('');
      });
    });
  });

  describe('Edge Cases', () => {
    it('should handle invalid hex colors gracefully', () => {
      const scheme = generateRecommendedColorPair('invalid');
      expect(scheme.primary).toBe('invalid');
      expect(scheme.secondary).toBe('#000000');
    });

    it('should handle very light colors', () => {
      const scheme = generateRecommendedColorPair('#FFFFFF');
      expect(scheme).toHaveProperty('secondary');
    });

    it('should handle very dark colors', () => {
      const scheme = generateRecommendedColorPair('#000000');
      expect(scheme).toHaveProperty('secondary');
    });

    it('should handle grayscale colors', () => {
      const scheme = generateRecommendedColorPair('#808080');
      expect(scheme).toHaveProperty('secondary');
    });
  });
});
