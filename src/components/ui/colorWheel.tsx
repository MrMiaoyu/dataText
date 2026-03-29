import React, { useState, useRef, useEffect, useCallback } from 'react';

interface ColorWheelProps {
  colors: string[];
  onColorsChange: (colors: string[]) => void;
  mode: 'free' | 'recommended';
  className?: string;
}

const ColorWheel: React.FC<ColorWheelProps> = ({ colors, onColorsChange, mode, className = '' }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const getColorPosition = useCallback((color: string, centerX: number, centerY: number, radius: number): { x: number; y: number } => {
    // Convert hex to HSL
    const hsl = hexToHsl(color);
    if (!hsl) return { x: centerX, y: centerY - radius * 0.6 };

    const angle = hsl.h * Math.PI / 180;
    const distance = radius * (1 - hsl.l / 100) * 0.8;

    return {
      x: centerX + Math.cos(angle) * distance,
      y: centerY + Math.sin(angle) * distance
    };
  }, []);

  const drawColorHandle = useCallback((ctx: CanvasRenderingContext2D, x: number, y: number, isActive: boolean, color: string) => {
    // Draw outer circle with color
    ctx.beginPath();
    ctx.arc(x, y, isActive ? 12 : 10, 0, 2 * Math.PI);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = '#333333';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // Draw inner white circle for contrast
    ctx.beginPath();
    ctx.arc(x, y, isActive ? 6 : 5, 0, 2 * Math.PI);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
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
    const radius = Math.min(width, height) / 2 - 20;

    ctx.clearRect(0, 0, width, height);

    // Draw color wheel
    for (let angle = 0; angle < 360; angle += 1) {
      const gradient = ctx.createLinearGradient(centerX - radius, centerY, centerX + radius, centerY);
      gradient.addColorStop(0, `hsl(${angle}, 100%, 50%)`);
      gradient.addColorStop(1, `hsl(${angle + 180}, 100%, 50%)`);
      
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, (angle - 0.5) * Math.PI / 180, (angle + 0.5) * Math.PI / 180);
      ctx.lineTo(centerX, centerY);
      ctx.closePath();
      ctx.fillStyle = gradient;
      ctx.fill();
    }

    // Draw center circle (white)
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius * 0.4, 0, 2 * Math.PI);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = '#e0e0e0';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Draw color handles
    colors.forEach((color, index) => {
      const position = getColorPosition(color, centerX, centerY, radius);
      drawColorHandle(ctx, position.x, position.y, index === activeIndex, color);
    });
  }, [colors, activeIndex, getColorPosition, drawColorHandle]);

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

  const getColorFromPosition = (x: number, y: number): string => {
    const canvas = canvasRef.current;
    if (!canvas) return '#000000';

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(canvas.width, canvas.height) / 2 - 20;

    const dx = x - centerX;
    const dy = y - centerY;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance > radius) {
      return '#000000';
    }

    if (distance < radius * 0.4) {
      // Center white area
      const lightness = 100 - (distance / (radius * 0.4)) * 30;
      return hslToHex(0, 0, lightness);
    }

    const angle = Math.atan2(dy, dx) * 180 / Math.PI;
    const hue = (angle + 360) % 360;
    const lightness = 50 - (distance - radius * 0.4) / (radius * 0.6) * 30;

    return hslToHex(hue, 100, lightness);
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Check if clicking on a color handle
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(canvas.width, canvas.height) / 2 - 20;

    for (let i = 0; i < colors.length; i++) {
      const position = getColorPosition(colors[i], centerX, centerY, radius);
      const dx = x - position.x;
      const dy = y - position.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance <= 12) {
        setActiveIndex(i);
        setIsDragging(true);
        return;
      }
    }

    // If not clicking on a handle, add a new color if in free mode
    if (mode === 'free') {
      const newColor = getColorFromPosition(x, y);
      // 在自由模式下，最多选择两种颜色
      if (colors.length < 2) {
        onColorsChange([...colors, newColor]);
      } else {
        // 如果已经有两种颜色，替换最后一种
        const newColors = [...colors];
        newColors[1] = newColor;
        onColorsChange(newColors);
      }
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
    const newColors = [...colors];
    newColors[activeIndex] = newColor;
    onColorsChange(newColors);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    setActiveIndex(null);
  };

  return (
    <div className={`relative ${className}`}>
      <canvas
        ref={canvasRef}
        width={300}
        height={300}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        className="cursor-crosshair border border-border rounded-xl"
      />
      {mode === 'recommended' && (
        <div className="absolute top-2 right-2 bg-white/80 backdrop-blur-sm px-2 py-1 rounded-md text-xs font-medium text-muted-foreground border border-border">
          推荐模式
        </div>
      )}
    </div>
  );
};

export default ColorWheel;