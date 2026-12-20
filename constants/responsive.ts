import { useWindowDimensions } from 'react-native';

// Below this width the layouts switch to a single, stacked column.
export const MOBILE_BREAKPOINT = 700;

// Diary pieces are sized as a share of the screen width, which made them tiny on phones.
// On phones they use a wider "pretend" width instead; desktop is untouched.
export const phoneScaledWidth = (width: number, factor: number) =>
  width < MOBILE_BREAKPOINT ? width * factor : width;

// A phone held sideways: wide but very short. Laptops and tablets are taller than this.
export const isShortLandscape = (width: number, height: number) => width > height && height < 600;

export function useIsShortLandscape() {
  const { width, height } = useWindowDimensions();
  return isShortLandscape(width, height);
}

export function useIsMobile() {
  const { width } = useWindowDimensions();
  return width < MOBILE_BREAKPOINT;
}
