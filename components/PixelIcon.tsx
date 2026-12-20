import { AppColors } from '@/constants/theme';
import React from 'react';
import Svg, { Rect } from 'react-native-svg';

// Small blocky shapes in the game's pixel style. Each # is one pixel.
const SHAPES = {
  retry: [
    '...#####..#',
    '..#######.#',
    '.###...####',
    '###....####',
    '##....#####',
    '##.........',
    '##.......##',
    '###.....###',
    '.###...###.',
    '..#######..',
    '...#####...',
  ],
  star: [
    '.....#.....',
    '....###....',
    '....###....',
    '###########',
    '.#########.',
    '..#######..',
    '..#######..',
    '..#######..',
    '.####.####.',
    '.##.....##.',
    '...........',
  ],
  up: [
    '.....#.....',
    '....###....',
    '...#####...',
    '..#######..',
    '.#########.',
    '###########',
    '...#####...',
    '...#####...',
    '...#####...',
    '...#####...',
    '...#####...',
  ],
};

export type PixelIconName = keyof typeof SHAPES;

// Sizes that are a multiple of 11 stay sharpest.
export default function PixelIcon({ name, size = 33, color = AppColors.blue }: {
  name: PixelIconName;
  size?: number;
  color?: string;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 11 11" style={{ flexShrink: 0 }}>
      {SHAPES[name].flatMap((row, y) =>
        // one block per run of pixels, so no thin lines show between them
        [...row.matchAll(/#+/g)].map((run) => (
          <Rect key={`${run.index}-${y}`} x={run.index} y={y} width={run[0].length} height={1.02} fill={color} />
        ))
      )}
    </Svg>
  );
}
