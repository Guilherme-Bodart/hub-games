import { RawColors, ThemeName, ThemeTokens } from '@/src/theme/types';

const STUDIO_RAW: RawColors = {
  background: '#F8F9FF',
  primary: '#4338CA',
  secondary: '#EFF4FF',
  accent: '#D94B69',
  surface: '#FFFFFF',
};

const studioPartyTheme: ThemeTokens = {
  name: 'studioParty',
  label: 'Studio Party',
  raw: STUDIO_RAW,
  semantic: {
    bg: {
      app: '#F8F9FF',
      surface: '#FFFFFF',
      subtle: '#EFF4FF',
      elevated: '#FFFFFF',
      overlay: '#FFFFFF',
      scrim: 'rgba(11, 28, 48, 0.48)',
    },
    text: {
      primary: '#0B1C30',
      secondary: '#464554',
      muted: '#737182',
      inverse: '#FFFFFF',
    },
    border: {
      subtle: '#DCE5F5',
      hairline: '#DCE5F5',
      strong: '#C7C4D7',
      accent: '#4338CA',
      focus: '#4338CA',
    },
    button: {
      primary: {
        bg: '#4338CA',
        plinth: '#2A14B4',
        text: '#FFFFFF',
        glow: '#4338CA',
      },
      secondary: {
        bg: '#FFFFFF',
        plinth: '#D4DDF0',
        text: '#0B1C30',
      },
      accent: {
        bg: '#D94B69',
        plinth: '#B32E4B',
        text: '#FFFFFF',
      },
      destructive: {
        bg: '#C93655',
        plinth: '#8E223B',
        text: '#FFFFFF',
      },
      ghost: {
        bg: '#EFF4FF',
        plinth: '#DCE5F5',
        text: '#0B1C30',
      },
    },
    card: {
      bg: '#FFFFFF',
      border: '#DCE5F5',
      radius: 20,
      borderWidth: 1,
    },
    input: {
      bg: '#FFFFFF',
      border: '#C7C4D7',
      text: '#0B1C30',
      placeholder: '#737182',
    },
    badge: {
      successBg: '#E6FBF3',
      successText: '#0E7C56',
      errorBg: '#FFE8EC',
      errorText: '#B32E4B',
      warningBg: '#FFFBEB',
      warningText: '#B45309',
      infoBg: '#E5F2FF',
      infoText: '#006591',
      hostBg: '#FFFBEB',
      hostText: '#B45309',
      neutralBg: '#EFF4FF',
      neutralText: '#464554',
    },
    status: {
      success: '#109E6D',
      error: '#D94B69',
      warning: '#F59E0B',
      info: '#0EA5E9',
    },
    shadow: {
      base: '#2A14B4',
    },
    layout: {
      spacing: {
        xs: 4,
        sm: 8,
        md: 16,
        lg: 24,
        xl: 32,
        xxl: 48,
      },
      radius: {
        sm: 10,
        md: 14,
        lg: 18,
        xl: 24,
        full: 999,
      },
      borderWidth: {
        subtle: 1,
        medium: 1,
        strong: 2,
      },
      minTouchTarget: 44,
    },
    elevation: {
      low: {
        shadowOpacity: 0.07,
        shadowRadius: 12,
        elevation: 3,
      },
      medium: {
        shadowOpacity: 0.12,
        shadowRadius: 18,
        elevation: 6,
      },
      high: {
        shadowOpacity: 0.18,
        shadowRadius: 24,
        elevation: 10,
      },
    },
    motion: {
      duration: {
        instant: 100,
        fast: 180,
        normal: 250,
        slow: 450,
      },
      feedback: {
        pressedOpacity: 0.96,
        disabledOpacity: 0.5,
      },
    },
    game: {
      phase: {
        waiting: '#7A85A3',
        secrets: '#6366F1',
        ordering: '#0EA5E9',
        revealing: '#FF4D6D',
        finished: '#12B981',
        reveal: '#FF4D6D',
        clues: '#0EA5E9',
        roundDecision: '#5B6CFF',
        voting: '#F59E0B',
        guessing: '#6366F1',
        result: '#12B981',
      },
      connection: {
        connected: '#12B981',
        reconnecting: '#F59E0B',
        error: '#F43F5E',
        offline: '#7A85A3',
      },
      result: {
        success: '#109E6D',
        failure: '#D94B69',
        pending: '#4338CA',
      },
    },
    zIndex: {
      hud: 20,
      floating: 30,
      overlay: 40,
      modal: 50,
    },
    typography: {
      titleFamily: 'Baloo2_700Bold',
      bodyFamily: 'Nunito_700Bold',
      numberFamily: 'Nunito_800ExtraBold',
      titleWeight: '400',
      bodyWeight: '400',
      numberWeight: '400',
    },
  },
};

const themes: Record<ThemeName, ThemeTokens> = {
  studioParty: studioPartyTheme,
};

export const themeOptions: Array<{ name: ThemeName; label: string }> = [
  { name: 'studioParty', label: studioPartyTheme.label },
];

export const isThemeName = (value: string): value is ThemeName => value === 'studioParty';

export const resolveThemeName = (value: string): ThemeName | null => {
  if (
    value === 'studioParty' ||
    value === 'coralPop' ||
    value === 'mintJam' ||
    value === 'blueberrySky' ||
    value === 'neonParty' ||
    value === 'sunsetPulse' ||
    value === 'arcadeIce'
  ) {
    return 'studioParty';
  }
  return null;
};

export const getTheme = (_name: ThemeName = 'studioParty'): ThemeTokens => themes.studioParty;

export const resolveThemeSystemGradient = (_name: ThemeName = 'studioParty'): [string, string] => [
  '#F8F9FF',
  '#EFF4FF',
];

export const defaultThemeName: ThemeName = 'studioParty';
