# Gradient Background Generator

一个强大的 Next.js 应用程序，用于创建精美的 SVG 渐变背景，支持实时预览和智能色彩推荐。

## 功能特性

- **实时预览**: 修改颜色时即时查看渐变效果更新
- **双色彩轮选择**: 在交互式色轮上同时选择和调整两种颜色
- **双模式色彩选择**:
  - **自由选择模式**: 完全控制，在色轮上自由选择和拖拽两种颜色
  - **推荐选择模式**: 基于色彩理论（互补色、三角色、类比色等）智能推荐最佳配色方案
- **智能配色算法**: 基于 HSL 色彩空间和色彩和谐理论，自动计算最佳颜色组合
- **和谐度评分**: 实时显示当前颜色组合的和谐度分数
- **预设模板**: 精选的专业配色组合，一键应用
- **API 集成**: 通过 REST API 程序化生成渐变
- **SVG 导出**: 下载高质量的 SVG 文件
- **响应式设计**: 完美适配桌面和移动设备

## 色彩推荐算法

本项目实现了基于色彩理论的专业配色算法：

### 支持的配色方案

1. **互补色 (Complementary)**: 色轮上相对的颜色（180°），对比强烈
2. **分裂互补色 (Split Complementary)**: 互补色两侧的颜色（150°/210°），对比强烈但更加和谐
3. **三角色 (Triadic)**: 色轮上等距的三个颜色（120°间隔），平衡且丰富
4. **类比色 (Analogous)**: 色轮上相邻的颜色（±30°），和谐统一
5. **单色系 (Monochromatic)**: 相同色相的不同明度和饱和度，简洁优雅

### 和谐度评分系统

算法根据以下因素计算颜色组合的和谐度（0-100分）：
- 色相距离（基于色彩理论的最佳角度）
- 对比度（WCAG 标准）
- 色彩平衡性

## 快速开始

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

打开 [http://localhost:3000](http://localhost:3000) 查看应用。

### 构建

```bash
npm run build
```

### 预览

```bash
npm run preview
```

### 部署

```bash
npm run deploy
```

## 测试

运行测试套件验证色彩推荐算法的正确性：

```bash
npm test
```

### 测试覆盖范围

- **颜色转换**: Hex ↔ HSL ↔ RGB 转换函数
- **色彩分析**: 亮度、对比度、颜色距离计算
- **和谐配色**: 互补色、三角色、类比色等生成算法
- **和谐度评分**: 颜色组合和谐度计算
- **边界情况**: 无效输入、极端颜色值处理

## API 使用

通过 REST API 程序化生成渐变：

```
GET https://gbg.nuclearrockstone.xyz/api?colors=hex_FF0000&colors=hex_00FF00&width=800&height=600
```

### 参数

- `colors`: 十六进制颜色值，带 `hex_` 前缀（例如 `hex_FF0000` 表示红色）
- `width`: 图片宽度（100-2000 像素）
- `height`: 图片高度（100-2000 像素）

### 示例

```bash
# 生成红蓝渐变
curl "https://gbg.nuclearrockstone.xyz/api?colors=hex_FF0000&colors=hex_0000FF&width=800&height=600"

# 生成紫绿渐变
curl "https://gbg.nuclearrockstone.xyz/api?colors=hex_9333EA&colors=hex_22C55E&width=1200&height=800"
```

## 项目结构

```
src/
├── app/                    # Next.js 应用路由
│   ├── api/               # API 路由
│   ├── page.tsx           # 主页面
│   └── layout.tsx         # 根布局
├── components/            # React 组件
│   └── ui/
│       ├── colorWheel.tsx # 色轮组件（双模式）
│       ├── button.tsx     # 按钮组件
│       ├── card.tsx       # 卡片组件
│       └── input.tsx      # 输入框组件
├── hooks/                 # 自定义 React Hooks
│   └── useGradientGenerator.tsx
├── lib/                   # 工具函数和服务
│   ├── services/
│   │   ├── colorRecommendation.ts       # 色彩推荐算法
│   │   ├── colorRecommendation.test.ts  # 算法测试
│   │   └── gradientGenerator.ts         # 渐变生成器
│   ├── constants.ts       # 常量定义
│   └── utils.ts           # 工具函数
└── ...
```

## 技术栈

- **框架**: Next.js 15 + React 19
- **语言**: TypeScript
- **样式**: Tailwind CSS 4
- **UI 组件**: Radix UI
- **图标**: Lucide React
- **部署**: Cloudflare Pages

## 色彩理论基础

本项目基于以下成熟的色彩理论：

### HSL 色彩空间
- **H (Hue/色相)**: 0-360°，表示颜色在色轮上的位置
- **S (Saturation/饱和度)**: 0-100%，表示颜色的纯度
- **L (Lightness/明度)**: 0-100%，表示颜色的明暗程度

### 色彩和谐原则

色彩和谐是指在视觉上令人愉悦的颜色组合。常见的和谐模式包括：

| 模式 | 角度关系 | 视觉效果 |
|------|----------|----------|
| 互补色 | 180° | 强烈对比，视觉冲击力大 |
| 分裂互补色 | 150°/210° | 对比强烈但更加和谐 |
| 三角色 | 120°间隔 | 平衡且丰富 |
| 类比色 | ±30° | 和谐统一，过渡自然 |
| 单色系 | 0° | 简洁优雅 |

## 开发指南

### 添加新的配色方案

在 `src/lib/services/colorRecommendation.ts` 中添加新的配色算法：

```typescript
export function getNewHarmonyColors(baseColor: string): string[] {
  const hsl = hexToHsl(baseColor);
  if (!hsl) return [];
  
  // 实现新的配色逻辑
  const newHue = (hsl.h + 角度) % 360;
  return [hslToHex(newHue, hsl.s, hsl.l)];
}
```

### 修改和谐度评分权重

在 `calculateHarmonyScore` 函数中调整评分标准：

```typescript
// 调整各因素的权重
if (Math.abs(hueDistance - 180) < 15) score += 40;  // 互补色加分
if (contrast > 4.5) score += 30;                     // 高对比度加分
```

## 在线演示

**已部署应用**: [gbg.nuclearrockstone.xyz](https://gbg.nuclearrockstone.xyz)

## 许可证

MIT License

## 相关资源

- [Next.js 文档](https://nextjs.org/docs)
- [色彩理论入门](https://en.wikipedia.org/wiki/Color_theory)
- [HSL 色彩空间](https://en.wikipedia.org/wiki/HSL_and_HSV)
- [WCAG 对比度标准](https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum.html)
