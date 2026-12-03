import { alpha, createTheme } from '@mui/material/styles';

declare module '@mui/material/Paper' {
  interface PaperPropsVariantOverrides {
    glass: true;
  }
}

/**
 * Tokens centralizados de paleta, superficie vidrio y radios para poder
 * re-colorear toda la capa MUI modificando un único bloque.
 */
export const THEME_TOKENS = {
  palette: {
    primary: '#F27127',
    primaryLight: '#FB923C',
    primaryDark: '#C2410C',
    secondary: '#3098D9',
    backgroundDefault: '#111827',
    backgroundPaper: '#090E1A',
    textPrimary: '#F9FAFB',
    textSecondary: '#9CA3AF',
  },
  glass: {
    surfaceColor: '#0B1220',
    cardOpacity: 0.22,
    inputOpacity: 0.2,
    blurPx: 8,
    saturatePercent: 140,
    borderOpacity: 0.18,
    hoverBorderOpacity: 0.3,
    topHighlightOpacity: 0.22,
    inputTopHighlightOpacity: 0.14,
    shadowOpacity: 0.32,
  },
  radius: {
    card: 12,
    input: 8,
  },
} as const;

function createGlassBackdrop(opacity: number) {
  const backdropFilter = `blur(${THEME_TOKENS.glass.blurPx}px) saturate(${THEME_TOKENS.glass.saturatePercent}%)`;
  return {
    backgroundColor: alpha(THEME_TOKENS.glass.surfaceColor, opacity),
    backdropFilter,
    WebkitBackdropFilter: backdropFilter,
  };
}

export const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: THEME_TOKENS.palette.primary,
      light: THEME_TOKENS.palette.primaryLight,
      dark: THEME_TOKENS.palette.primaryDark,
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: THEME_TOKENS.palette.secondary,
    },
    background: {
      default: THEME_TOKENS.palette.backgroundDefault,
      paper: THEME_TOKENS.palette.backgroundPaper,
    },
    text: {
      primary: THEME_TOKENS.palette.textPrimary,
      secondary: THEME_TOKENS.palette.textSecondary,
    },
  },
  typography: {
    fontFamily: "'Geist Sans', ui-sans-serif, system-ui, -apple-system, sans-serif",
  },
  shape: {
    borderRadius: THEME_TOKENS.radius.input,
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: THEME_TOKENS.palette.backgroundDefault,
          color: THEME_TOKENS.palette.textPrimary,
        },
      },
    },
    MuiCard: {
      variants: [
        {
          props: { variant: 'glass' },
          style: ({ theme: muiTheme }) => ({
            ...createGlassBackdrop(THEME_TOKENS.glass.cardOpacity),
            backgroundImage: 'none',
            borderRadius: THEME_TOKENS.radius.card,
            border: `1px solid ${alpha(muiTheme.palette.common.white, THEME_TOKENS.glass.borderOpacity)}`,
            boxShadow: `inset 0 1px 0 ${alpha(muiTheme.palette.common.white, THEME_TOKENS.glass.topHighlightOpacity)}, 0 8px 32px ${alpha(muiTheme.palette.common.black, THEME_TOKENS.glass.shadowOpacity)}`,
          }),
        },
      ],
    },
    MuiTextField: {
      defaultProps: {
        variant: 'outlined',
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: ({ theme: muiTheme }) => ({
          ...createGlassBackdrop(THEME_TOKENS.glass.inputOpacity),
          borderRadius: THEME_TOKENS.radius.input,
          boxShadow: `inset 0 1px 0 ${alpha(muiTheme.palette.common.white, THEME_TOKENS.glass.inputTopHighlightOpacity)}`,
          transition: muiTheme.transitions.create(
            ['border-color', 'box-shadow', 'background-color'],
            { duration: muiTheme.transitions.duration.short }
          ),
          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: alpha(
              muiTheme.palette.common.white,
              THEME_TOKENS.glass.borderOpacity
            ),
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: alpha(
              muiTheme.palette.common.white,
              THEME_TOKENS.glass.hoverBorderOpacity
            ),
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: muiTheme.palette.primary.main,
            borderWidth: 1,
          },
          '&.Mui-focused': {
            boxShadow: `inset 0 1px 0 ${alpha(muiTheme.palette.common.white, THEME_TOKENS.glass.inputTopHighlightOpacity)}, 0 0 0 2px ${alpha(muiTheme.palette.primary.main, 0.28)}`,
          },
        }),
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        root: ({ theme: muiTheme }) => ({
          color: muiTheme.palette.text.secondary,
          '&.Mui-focused': {
            color: muiTheme.palette.primary.main,
          },
        }),
      },
    },
  },
});
