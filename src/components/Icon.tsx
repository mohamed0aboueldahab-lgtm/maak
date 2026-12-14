import React from 'react';
import Svg, { Circle, Ellipse, Line, Path, Polygon, Polyline, Rect } from 'react-native-svg';

import { ICONS, IconNode } from './icons';

type IconProps = {
  name: string;
  size?: number;
  color?: string;
  strokeWidth?: number;
};

function renderNode(node: IconNode, index: number, color: string, strokeWidth: number) {
  const raw = node.a as Record<string, string | number>;
  const fill = raw.fill === 'currentColor' ? color : (raw.fill as string | undefined) ?? 'none';
  const common = {
    key: index,
    fill,
    stroke: fill === 'none' ? color : 'none',
    strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };
  switch (node.tag) {
    case 'circle':
      return <Circle key={index} {...common} cx={raw.cx} cy={raw.cy} r={raw.r} />;
    case 'ellipse':
      return <Ellipse key={index} {...common} cx={raw.cx} cy={raw.cy} rx={raw.rx} ry={raw.ry} />;
    case 'rect':
      return (
        <Rect
          key={index}
          {...common}
          x={raw.x}
          y={raw.y}
          width={raw.width}
          height={raw.height}
          rx={raw.rx}
        />
      );
    case 'line':
      return <Line key={index} {...common} x1={raw.x1} y1={raw.y1} x2={raw.x2} y2={raw.y2} />;
    case 'polyline':
      return <Polyline key={index} {...common} points={raw.points} />;
    case 'polygon':
      return <Polygon key={index} {...common} points={raw.points} />;
    case 'path':
    default:
      return <Path key={index} {...common} d={raw.d as string} />;
  }
}

/** أيقونة واحدة من مجموعة مسارات Lucide، تعمل على الويب وأندرويد و iOS. */
export function Icon({ name, size = 24, color = '#0d2131', strokeWidth = 2 }: IconProps) {
  const nodes = ICONS[name];
  if (!nodes) return null;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {nodes.map((node, index) => renderNode(node, index, color, strokeWidth))}
    </Svg>
  );
}

export const ICON_NAMES = Object.keys(ICONS);
