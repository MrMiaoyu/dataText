import { hexToHsl, hslToHex, generateRecommendedColors, getContrastRatio } from './colorRecommendation';

describe('Color Recommendation Tests', () => {
  describe('hexToHsl', () => {
    it('should convert hex to HSL correctly', () => {
      const hsl = hexToHsl('#FF0000');
      expect(hsl).toEqual({ h: 0, s: 100, l: 50 });
    });

    it('should return null for invalid hex', () => {
      const hsl = hexToHsl('invalid');
      expect(hsl).toBeNull();
    });
  });

  describe('hslToHex', () => {
    it('should convert HSL to hex correctly', () => {
      const hex = hslToHex(0, 100, 50);
      expect(hex).toBe('#ff0000');
    });
  });

  describe('getContrastRatio', () => {
    it('should calculate contrast ratio correctly', () => {
      const ratio = getContrastRatio('#FFFFFF', '#000000');
      expect(ratio).toBeGreaterThan(21); // 21:1 contrast ratio
    });
  });

  describe('generateRecommendedColors', () => {
    it('should generate recommended colors', () => {
      const baseColor = '#FF0000';
      const recommendations = generateRecommendedColors(baseColor, 3);
      expect(recommendations).toHaveLength(3);
      expect(recommendations).not.toContain(baseColor);
    });

    it('should generate different colors for different base colors', () => {
      const recommendations1 = generateRecommendedColors('#FF0000', 3);
      const recommendations2 = generateRecommendedColors('#00FF00', 3);
      expect(recommendations1).not.toEqual(recommendations2);
    });
  });
});