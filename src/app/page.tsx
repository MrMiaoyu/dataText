'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import ColorWheel from '@/components/ui/colorWheel';
import { useGradientGenerator } from '@/hooks/useGradientGenerator';
import { colorPresets } from '@/lib/constants';
import { colorToParam } from '@/lib/utils';
import { generateColorRecommendations, ColorScheme, getHarmonyName } from '@/lib/services/colorRecommendation';
import { Download, RefreshCw, Palette, Sparkles, Layers, Code, Zap, Wand2, MousePointer2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function GradientGenerator() {
  const {
    colors,
    setColors,
    width,
    setWidth,
    height,
    setHeight,
    svgContent,
    isGenerating,
    generateGradient,
    downloadGradient
  } = useGradientGenerator();

  const [apiLinkCopied, setApiLinkCopied] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [mode, setMode] = useState<'free' | 'recommended'>('free');
  const [recommendations, setRecommendations] = useState<ColorScheme[]>([]);
  const [selectedRecommendation, setSelectedRecommendation] = useState(0);

  useEffect(() => {
    setMounted(true);
    generateGradient();
  }, [generateGradient]);

  // 当模式或颜色变化时更新推荐
  useEffect(() => {
    if (mode === 'recommended' && colors.length > 0) {
      const recs = generateColorRecommendations(colors[0]);
      setRecommendations(recs);
      if (recs.length > 0) {
        setColors([recs[0].primary, recs[0].secondary]);
      }
    }
  }, [mode]);

  const handleModeChange = (newMode: 'free' | 'recommended') => {
    setMode(newMode);
    setSelectedRecommendation(0);
    if (newMode === 'recommended' && colors.length > 0) {
      const recs = generateColorRecommendations(colors[0]);
      setRecommendations(recs);
      if (recs.length > 0) {
        setColors([recs[0].primary, recs[0].secondary]);
      }
    }
  };

  const handleWheelColorsChange = (newColors: string[]) => {
    setColors(newColors.slice(0, 2));
  };

  const handleRecommendationSelect = (index: number) => {
    setSelectedRecommendation(index);
    const scheme = recommendations[index];
    if (scheme) {
      setColors([scheme.primary, scheme.secondary]);
    }
  };

  const applyPreset = (preset: typeof colorPresets[0]) => {
    setColors(preset.colors.slice(0, 2));
  };

  const generateApiLink = () => {
    if (!mounted) return '';
    const baseUrl = typeof window !== 'undefined'
      ? `${window.location.origin}/api`
      : '/api';
    const params = new URLSearchParams();
    colors.forEach(color => params.append('colors', colorToParam(color)));
    params.append('width', width.toString());
    params.append('height', height.toString());
    return `${baseUrl}?${params.toString()}`;
  };

  const copyApiLink = async () => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        const apiLink = generateApiLink();
        await navigator.clipboard.writeText(apiLink);
        setApiLinkCopied(true);
        setTimeout(() => setApiLinkCopied(false), 2000);
      } catch (err) {
        console.error('Failed to copy API link:', err);
      }
    }
  };

  return (
    <div className="min-h-screen bg-background py-8 sm:py-12 px-4 sm:px-6 lg:px-8 transition-colors duration-300">
      <div className="max-w-7xl mx-auto space-y-12">
        
        {/* Hero Section */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center justify-center p-3 bg-primary/10 rounded-2xl mb-2 animate-fade-in">
            <Palette className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-bold text-foreground tracking-tight">
            Gradient Generator
          </h1>
          <p className="text-lg sm:text-xl text-muted-foreground font-sans max-w-2xl mx-auto leading-relaxed">
            创建精美的双色渐变背景，支持自由选择或智能推荐配色。
            <span className="text-primary font-medium ml-1">简单、快速、专业。</span>
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          
          {/* Left Column: Preview */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-card rounded-2xl shadow-sm border border-border p-1.5 sm:p-2">
              <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-muted/30 flex items-center justify-center border border-border/50">
                {svgContent ? (
                  <div 
                    dangerouslySetInnerHTML={{ __html: svgContent }}
                    className="w-full h-full transform transition-transform duration-500 hover:scale-[1.01] [&>svg]:w-full [&>svg]:h-full"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-3 text-muted-foreground">
                    <div className="animate-spin rounded-full h-10 w-10 border-4 border-muted border-t-primary"></div>
                    <span className="text-sm font-medium font-display">Generating...</span>
                  </div>
                )}
                
                <div className="absolute top-4 right-4 flex gap-2">
                  <Button 
                    onClick={generateGradient} 
                    disabled={isGenerating}
                    size="sm"
                    className="bg-white/90 dark:bg-black/80 hover:bg-white dark:hover:bg-black text-foreground shadow-sm backdrop-blur-sm border border-black/5 dark:border-white/10"
                  >
                    <RefreshCw className={cn("w-4 h-4 mr-2", isGenerating && "animate-spin")} />
                    Regenerate
                  </Button>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
               <Button 
                onClick={downloadGradient} 
                disabled={!svgContent}
                className="flex-1 h-12 text-base font-medium shadow-md hover:shadow-lg transition-all"
              >
                <Download className="w-5 h-5 mr-2" />
                Download SVG
              </Button>
              <Button 
                variant="outline"
                className="flex-1 h-12 text-base font-medium border-2 hover:bg-muted/50"
                onClick={copyApiLink}
              >
                 <Code className="w-5 h-5 mr-2" />
                 {apiLinkCopied ? 'Link Copied!' : 'Copy API Link'}
              </Button>
            </div>

            {/* API Section */}
            <div className="bg-muted/30 rounded-xl border border-border p-6 space-y-4">
              <div className="flex items-center gap-2 font-display text-lg font-semibold">
                <Zap className="w-5 h-5 text-chart-2" />
                <span>Developer API</span>
              </div>
              <div className="bg-card border border-border rounded-lg p-4 font-mono text-xs sm:text-sm text-muted-foreground break-all shadow-sm">
                {generateApiLink() || 'Loading...'}
              </div>
               <div className="flex gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-primary"></div>
                    <span>双色渐变</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-chart-2"></div>
                    <span>智能配色</span>
                  </div>
                </div>
            </div>
          </div>

          {/* Right Column: Controls */}
          <div className="lg:col-span-5 space-y-8">
            
            {/* Dimensions */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-border">
                 <Layers className="w-5 h-5 text-primary" />
                 <h2 className="font-display font-semibold text-lg">Dimensions</h2>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Width</label>
                  <div className="relative">
                    <Input
                      type="number"
                      value={width}
                      onChange={(e) => setWidth(Number(e.target.value))}
                      className="font-mono"
                    />
                    <span className="absolute right-3 top-2.5 text-xs text-muted-foreground">px</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Height</label>
                  <div className="relative">
                    <Input
                      type="number"
                      value={height}
                      onChange={(e) => setHeight(Number(e.target.value))}
                      className="font-mono"
                    />
                    <span className="absolute right-3 top-2.5 text-xs text-muted-foreground">px</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Color Selection */}
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-border">
                <div className="flex items-center gap-2">
                  <Palette className="w-5 h-5 text-primary" />
                  <h2 className="font-display font-semibold text-lg">Color Selection</h2>
                </div>
              </div>

              {/* Mode Selection */}
              <div className="grid grid-cols-2 gap-3 p-1 bg-muted rounded-xl">
                <button
                  onClick={() => handleModeChange('free')}
                  className={`flex items-center justify-center gap-2 py-3 px-4 rounded-lg text-sm font-medium transition-all ${
                    mode === 'free'
                      ? 'bg-white dark:bg-background shadow-sm text-foreground'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <MousePointer2 className="w-4 h-4" />
                  自由选择
                </button>
                <button
                  onClick={() => handleModeChange('recommended')}
                  className={`flex items-center justify-center gap-2 py-3 px-4 rounded-lg text-sm font-medium transition-all ${
                    mode === 'recommended'
                      ? 'bg-white dark:bg-background shadow-sm text-foreground'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <Wand2 className="w-4 h-4" />
                  推荐选择
                </button>
              </div>

              {/* Mode Description */}
              <div className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-lg">
                {mode === 'free' ? (
                  <span className="flex items-center gap-2">
                    <MousePointer2 className="w-4 h-4" />
                    在色轮上自由选择和拖拽两种颜色，创建您独特的渐变组合
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <Wand2 className="w-4 h-4" />
                    选择一个主色，系统将基于色彩理论为您推荐最佳配色方案
                  </span>
                )}
              </div>

              {/* Color Wheel */}
              <ColorWheel
                colors={colors}
                onColorsChange={handleWheelColorsChange}
                mode={mode}
                className="mb-4"
              />

              {/* Recommendation Cards - Only show in recommended mode */}
              {mode === 'recommended' && recommendations.length > 0 && (
                <div className="space-y-3">
                  <div className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <Sparkles className="w-4 h-4" />
                    推荐配色方案
                  </div>
                  <div className="grid grid-cols-1 gap-2 max-h-[240px] overflow-y-auto pr-1">
                    {recommendations.map((scheme, index) => (
                      <button
                        key={index}
                        onClick={() => handleRecommendationSelect(index)}
                        className={`flex items-center gap-3 p-3 rounded-xl border transition-all text-left ${
                          selectedRecommendation === index
                            ? 'border-primary bg-primary/5'
                            : 'border-border hover:border-primary/50 hover:bg-muted/50'
                        }`}
                      >
                        {/* 颜色预览 */}
                        <div className="flex -space-x-2">
                          <div
                            className="w-10 h-10 rounded-full border-2 border-white shadow-sm"
                            style={{ backgroundColor: scheme.primary }}
                          />
                          <div
                            className="w-10 h-10 rounded-full border-2 border-white shadow-sm"
                            style={{ backgroundColor: scheme.secondary }}
                          />
                        </div>
                        
                        {/* 方案信息 */}
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium truncate">
                            {getHarmonyName(scheme.harmony)}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {scheme.primary} → {scheme.secondary}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Color Inputs */}
              <div className="space-y-3">
                <div className="text-sm font-medium text-muted-foreground">颜色值</div>
                <div className="grid grid-cols-2 gap-3">
                  {colors.slice(0, 2).map((color, index) => (
                    <div key={index} className="space-y-2">
                      <label className="text-xs text-muted-foreground">
                        {index === 0 ? '主色 (Primary)' : '辅色 (Secondary)'}
                      </label>
                      <div className="flex items-center gap-2">
                        <Input
                          type="color"
                          value={color}
                          onChange={(e) => {
                            const newColors = [...colors];
                            newColors[index] = e.target.value;
                            setColors(newColors);
                          }}
                          disabled={mode === 'recommended' && index === 1}
                          className="w-12 h-10 p-1 rounded-lg cursor-pointer"
                        />
                        <Input
                          type="text"
                          value={color.toUpperCase()}
                          onChange={(e) => {
                            const newColors = [...colors];
                            newColors[index] = e.target.value;
                            setColors(newColors);
                          }}
                          disabled={mode === 'recommended' && index === 1}
                          className="flex-1 font-mono text-sm"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Presets */}
             <div className="space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-border">
                 <Sparkles className="w-5 h-5 text-primary" />
                 <h2 className="font-display font-semibold text-lg">Presets</h2>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {colorPresets.map((preset) => (
                  <button
                    key={preset.name}
                    onClick={() => applyPreset(preset)}
                    className="group relative overflow-hidden rounded-lg aspect-[3/2] border border-border shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5"
                  >
                    <div 
                      className="absolute inset-0" 
                      style={{ background: `linear-gradient(135deg, ${preset.colors[0]}, ${preset.colors[1] || preset.colors[0]})` }}
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
                    <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/50 to-transparent">
                      <span className="text-xs font-medium text-white drop-shadow-sm">
                        {preset.name}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
