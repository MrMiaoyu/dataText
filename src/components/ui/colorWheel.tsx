import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ColorScheme, generateColorRecommendations, getHarmonyName, getHarmonyDescription, calculateHarmonyScore } from '@/lib/services/colorRecommendation';

export interface ColorWheelProps {
  colors: string[];
  onColorsChange: (colors: string[]) => void;
  mode: 'free' | 'recommended';
  className?: string;
}

const ColorWheel: React.FC<ColorWheelProps> = ({ colors, onColorsChange, mode, className = '' }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [recommendations, setRecommendations] = useState<ColorScheme[]>([]);
  const [selectedRecommendation, setSelectedRecommendation] = useState<number>(0);
  const [harmonyScore, setHarmonyScore] = useState<number>(0);

  // 当主色变化时生成推荐
  useEffect(() => {
    if (mode === 'recommended' && colors.length > 0) {
      const primaryColor = colors[0];
      const recs = generateColorRecommendations(primaryColor);
      setRecommendations(recs);
      
      // 应用当前选中的推荐方案
      if (recs.length > 0) {
        const scheme = recs[selectedRecommendation] || recs[0];
        onColorsChange([scheme.primary, scheme.secondary]);
        setHarmonyScore(calculateHarmonyScore([scheme.primary, scheme.secondary]));
      }
    }
  }, [mode, colors[0]]);

  // 当选择不同的推荐方案时
  const handleRecommendationSelect = (index: number) => {
    setSelectedRecommendation(index);
    const scheme = recommendations[index];
    if (scheme) {
      onColorsChange([scheme.primary, scheme.secondary]);
      setHarmonyScore(calculateHarmonyScore([scheme.primary, scheme.secondary]));
    }
  };

  const getColorPosition = useCallback((color: string, centerX: number, centerY: number, radius: number): { x: number; y: number } => {
    const hsl = hexToHsl(color);
    if (!hsl) return { x: centerX, y: centerY - radius * 0.6 };

    const angle = (hsl.h - 90) * Math.PI / 180;
    const distance = radius * 0.4 + (radius * 0.5) * (hsl.s / 100);

    return {
      x: centerX + Math.cos(angle) * distance,
      y: centerY + Math.sin(angle) * distance
    };
  }, []);

  const drawColorHandle = useCallback((ctx: CanvasRenderingContext2D, x: number, y: number, isActive: boolean, color: string, label?: string) => {
    // 外发光效果
    if (isActive) {
      ctx.beginPath();
      ctx.arc(x, y, 16, 0, 2 * Math.PI);
      ctx.fillStyle = color + '40';
      ctx.fill();
    }

    // 外圈
    ctx.beginPath();
    ctx.arc(x, y, isActive ? 12 : 10, 0, 2 * Math.PI);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.stroke();
    
    // 内圈
    ctx.beginPath();
    ctx.arc(x, y, isActive ? 6 : 5, 0, 2 * Math.PI);
    ctx.fillStyle = isActive ? '#ffffff' : 'rgba(255,255,255,0.5)';
    ctx.fill();

    // 标签
    if (label) {
      ctx.font = 'bold 11px sans-serif';
      ctx.fillStyle = '#333333';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, x, y);
    }
  }, []);

  const drawColorWheel = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) / 2 - 25;

    ctx.clearRect(0, 0, width, height);

    // 绘制色轮背景
    const imageData = ctx.createImageData(width, height);
    const data = imageData.data;

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const dx = x - centerX;
        const dy = y - centerY;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance <= radius) {
          const angle = Math.atan2(dy, dx);
          const hue = ((angle * 180 / Math.PI) + 90 + 360) % 360;
          const saturation = Math.min(100, (distance / radius) * 100);
          
          const [r, g, b] = hslToRgb(hue, saturation, 50);
          const index = (y * width + x) * 4;
          data[index] = r;
          data[index + 1] = g;
          data[index + 2] = b;
          data[index + 3] = 255;
        }
      }
    }
    ctx.putImageData(imageData, 0, 0);

    // 绘制中心白色区域
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius * 0.35, 0, 2 * Math.PI);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = '#e0e0e0';
    ctx.lineWidth = 1;
    ctx.stroke();

    // 绘制颜色手柄
    const displayColors = mode === 'recommended' && recommendations.length > 0
      ? [recommendations[selectedRecommendation]?.primary || colors[0], recommendations[selectedRecommendation]?.secondary || colors[1]]
      : colors.slice(0, 2);

    displayColors.forEach((color, index) => {
      if (color) {
        const position = getColorPosition(color, centerX, centerY, radius);
        const label = index === 0 ? '1' : '2';
        drawColorHandle(ctx, position.x, position.y, index === activeIndex, color, label);
      }
    });

    // 绘制连接线
    if (displayColors.length === 2 && displayColors[0] && displayColors[1]) {
      const pos1 = getColorPosition(displayColors[0], centerX, centerY, radius);
      const pos2 = getColorPosition(displayColors[1], centerX, centerY, radius);
      
      ctx.beginPath();
      ctx.moveTo(pos1.x, pos1.y);
      ctx.lineTo(pos2.x, pos2.y);
      ctx.strokeStyle = 'rgba(0,0,0,0.2)';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }, [colors, activeIndex, getColorPosition, drawColorHandle, mode, recommendations, selectedRecommendation]);

  useEffect(() => {
    drawColorWheel();
  }, [drawColorWheel]);

  const hexToHsl = (hex: string): { h: number; s: number; l: number } | null => {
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
  };

  const hslToRgb = (h: number, s: number, l: number): [number, number, number] => {
    s /= 100;
    l /= 100;
    const k = (n: number) => (n + h / 30) % 12;
    const a = s * Math.min(l, 1 - l);
    const f = (n: number) => {
      const color = l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
      return Math.round(255 * color);
    };
    return [f(0), f(8), f(4)];
  };

  const getColorFromPosition = (x: number, y: number): string => {
    const canvas = canvasRef.current;
    if (!canvas) return '#000000';

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(canvas.width, canvas.height) / 2 - 25;

    const dx = x - centerX;
    const dy = y - centerY;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance > radius) {
      return '#000000';
    }

    if (distance < radius * 0.35) {
      const lightness = 100 - (distance / (radius * 0.35)) * 20;
      return hslToHex(0, 0, lightness);
    }

    const angle = Math.atan2(dy, dx);
    const hue = ((angle * 180 / Math.PI) + 90 + 360) % 360;
    const saturation = Math.min(100, ((distance - radius * 0.35) / (radius * 0.65)) * 100);

    return hslToHex(hue, saturation, 50);
  };

  const hslToHex = (h: number, s: number, l: number): string => {
    s /= 100;
    l /= 100;
    const k = (n: number) => (n + h / 30) % 12;
    const a = s * Math.min(l, 1 - l);
    const f = (n: number) => {
      const color = l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
      return Math.round(255 * color).toString(16).padStart(2, '0');
    };
    return `#${f(0)}${f(8)}${f(4)}`;
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(canvas.width, canvas.height) / 2 - 25;

    // 检查是否点击了颜色手柄
    const displayColors = mode === 'recommended' && recommendations.length > 0
      ? [recommendations[selectedRecommendation]?.primary || colors[0], recommendations[selectedRecommendation]?.secondary || colors[1]]
      : colors.slice(0, 2);

    for (let i = 0; i < displayColors.length; i++) {
      if (!displayColors[i]) continue;
      const position = getColorPosition(displayColors[i], centerX, centerY, radius);
      const dx = x - position.x;
      const dy = y - position.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance <= 15) {
        setActiveIndex(i);
        setIsDragging(true);
        return;
      }
    }

    // 在自由模式下，点击色轮添加/修改颜色
    if (mode === 'free') {
      const newColor = getColorFromPosition(x, y);
      if (colors.length < 2) {
        onColorsChange([...colors, newColor]);
      } else {
        // 找到最近的颜色手柄并替换
        let closestIndex = 0;
        let minDistance = Infinity;
        
        displayColors.forEach((color, index) => {
          if (!color) return;
          const pos = getColorPosition(color, centerX, centerY, radius);
          const dist = Math.sqrt(Math.pow(x - pos.x, 2) + Math.pow(y - pos.y, 2));
          if (dist < minDistance) {
            minDistance = dist;
            closestIndex = index;
          }
        });

        const newColors = [...colors];
        newColors[closestIndex] = newColor;
        onColorsChange(newColors);
        setActiveIndex(closestIndex);
        setIsDragging(true);
      }
    } else {
      // 在推荐模式下，只允许修改主色
      const newColor = getColorFromPosition(x, y);
      const newColors = [newColor, colors[1] || '#000000'];
      onColorsChange(newColors);
      setActiveIndex(0);
      setIsDragging(true);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDragging || activeIndex === null) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const newColor = getColorFromPosition(x, y);
    
    if (mode === 'free') {
      const newColors = [...colors];
      newColors[activeIndex] = newColor;
      onColorsChange(newColors);
    } else {
      // 推荐模式下只更新主色
      if (activeIndex === 0) {
        onColorsChange([newColor, colors[1] || '#000000']);
      }
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    setActiveIndex(null);
  };

  return (
    <div className={`space-y-4 ${className}`}>
      {/* 色轮画布 */}
      <div className="relative flex justify-center">
        <canvas
          ref={canvasRef}
          width={280}
          height={280}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          className="cursor-crosshair rounded-full shadow-lg"
        />
        
        {/* 模式标签 */}
        <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-full text-xs font-medium text-muted-foreground border border-border shadow-sm">
          {mode === 'free' ? '自由选择' : '推荐选择'}
        </div>

        {/* 和谐度评分 */}
        {mode === 'recommended' && harmonyScore > 0 && (
          <div className="absolute bottom-2 left-2 bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-full text-xs font-medium border border-border shadow-sm">
            <span className="text-muted-foreground">和谐度: </span>
            <span className={harmonyScore >= 80 ? 'text-green-600' : harmonyScore >= 60 ? 'text-yellow-600' : 'text-orange-600'}>
              {harmonyScore}分
            </span>
          </div>
        )}
      </div>

      {/* 推荐方案选择器 */}
      {mode === 'recommended' && recommendations.length > 0 && (
        <div className="space-y-3">
          <div className="text-sm font-medium text-muted-foreground">
            推荐配色方案
          </div>
          <div className="grid grid-cols-1 gap-2 max-h-[200px] overflow-y-auto">
            {recommendations.map((scheme, index) => (
              <button
                key={index}
                onClick={() => handleRecommendationSelect(index)}
                className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${
                  selectedRecommendation === index
                    ? 'border-primary bg-primary/5'
                    : 'border-border hover:border-primary/50 hover:bg-muted/50'
                }`}
              >
                {/* 颜色预览 */}
                <div className="flex -space-x-1">
                  <div
                    className="w-8 h-8 rounded-full border-2 border-white shadow-sm"
                    style={{ backgroundColor: scheme.primary }}
                  />
                  <div
                    className="w-8 h-8 rounded-full border-2 border-white shadow-sm"
                    style={{ backgroundColor: scheme.secondary }}
                  />
                </div>
                
                {/* 方案信息 */}
                <div className="flex-1 text-left">
                  <div className="text-sm font-medium">
                    {getHarmonyName(scheme.harmony)}
                  </div>
                  <div className="text-xs text-muted-foreground line-clamp-1">
                    {getHarmonyDescription(scheme.harmony)}
                  </div>
                </div>

                {/* 和谐度 */}
                <div className="text-xs font-medium text-muted-foreground">
                  {calculateHarmonyScore([scheme.primary, scheme.secondary])}分
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 颜色值显示 */}
      <div className="grid grid-cols-2 gap-3">
        {colors.slice(0, 2).map((color, index) => (
          <div
            key={index}
            className="flex items-center gap-2 p-2 rounded-lg border border-border bg-muted/30"
          >
            <div
              className="w-6 h-6 rounded-full border border-border"
              style={{ backgroundColor: color }}
            />
            <span className="text-xs font-mono uppercase">{color}</span>
            <span className="text-xs text-muted-foreground">
              {index === 0 ? '(主色)' : '(辅色)'}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ColorWheel;
