import { useWindowDimensions } from 'react-native';

// Below this width the layouts switch to a single, stacked column.
export const MOBILE_BREAKPOINT = 700;

export function useIsMobile() {
  const { width } = useWindowDimensions();
  return width < MOBILE_BREAKPOINT;
}
