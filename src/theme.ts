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
    primary: '#F6BB20',
    primaryLight: '#F8CB4C',
    primaryDark: '#D99B0C',
    secondary: '#DAD2C8',
    backgroundDefault: '#050608',
    backgroundPaper: '#0B0C10',
    textPrimary: '#FFFFFF',
    textSecondary: '#DAD2C8',
  },
  glass: {
    surfaceColor: '#050608',
    cardOpacity: 0.45,
    inputOpacity: 0.25,
    blurPx: 10,
    saturatePercent: 140,
    borderOpacity: 0.16,
    hoverBorderOpacity: 0.3,
    topHighlightOpacity: 0.16,
    inputTopHighlightOpacity: 0.1,
    shadowOpacity: 0.36,
  },
  radius: {
    card: 16,
    input: 8,
    chip: 6,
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
      contrastText: '#000000',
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
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          borderRadius: THEME_TOKENS.radius.input,
        },
        contained: ({ theme: muiTheme }) => ({
          '&.MuiButton-containedPrimary:hover': {
            backgroundColor: muiTheme.palette.primary.light,
          },
        }),
        outlined: ({ theme: muiTheme }) => ({
          borderColor: alpha(
            muiTheme.palette.common.white,
            THEME_TOKENS.glass.borderOpacity
          ),
          color: muiTheme.palette.text.secondary,
          '&:hover': {
            borderColor: muiTheme.palette.primary.main,
            backgroundColor: alpha(muiTheme.palette.primary.main, 0.12),
            color: muiTheme.palette.text.primary,
          },
        }),
        text: ({ theme: muiTheme }) => ({
          color: muiTheme.palette.text.secondary,
          '&:hover': {
            backgroundColor: alpha(muiTheme.palette.common.white, 0.08),
            color: muiTheme.palette.text.primary,
          },
        }),
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: THEME_TOKENS.radius.chip,
          fontWeight: 600,
        },
      },
    },
    MuiDivider: {
      styleOverrides: {
        root: ({ theme: muiTheme }) => ({
          borderColor: alpha(muiTheme.palette.common.white, 0.14),
        }),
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
          '& .MuiOutlinedInput-input': {
            backgroundColor: 'transparent',
            border: 0,
            borderRadius: 0,
            boxShadow: 'none',
            color: THEME_TOKENS.palette.textPrimary,
            '&::placeholder': {
              color: THEME_TOKENS.palette.textSecondary,
              opacity: 0.65,
            },
            '&:focus': {
              outline: 'none',
              boxShadow: 'none',
            },
            '&:-webkit-autofill, &:-webkit-autofill:hover, &:-webkit-autofill:focus':
              {
                WebkitBoxShadow: '0 0 0 100px #0F1218 inset',
                WebkitTextFillColor: THEME_TOKENS.palette.textPrimary,
                caretColor: THEME_TOKENS.palette.textPrimary,
                borderRadius: THEME_TOKENS.radius.input,
              },
          },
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
    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: THEME_TOKENS.radius.input,
          backdropFilter: `blur(${THEME_TOKENS.glass.blurPx}px)`,
        },
      },
    },
    MuiSelect: {
      styleOverrides: {
        icon: ({ theme: muiTheme }) => ({
          color: muiTheme.palette.text.secondary,
        }),
      },
    },
    MuiMenu: {
      styleOverrides: {
        paper: ({ theme: muiTheme }) => ({
          ...createGlassBackdrop(0.92),
          backgroundImage: 'none',
          border: `1px solid ${alpha(muiTheme.palette.common.white, THEME_TOKENS.glass.borderOpacity)}`,
        }),
      },
    },
    MuiTableContainer: {
      styleOverrides: {
        root: ({ theme: muiTheme }) => ({
          ...createGlassBackdrop(THEME_TOKENS.glass.cardOpacity),
          backgroundImage: 'none',
          borderRadius: THEME_TOKENS.radius.card,
          border: `1px solid ${alpha(muiTheme.palette.common.white, THEME_TOKENS.glass.borderOpacity)}`,
        }),
      },
    },
    MuiTableHead: {
      styleOverrides: {
        root: {
          backgroundColor: alpha(THEME_TOKENS.glass.surfaceColor, 0.55),
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: ({ theme: muiTheme }) => ({
          borderBottom: `1px solid ${alpha(muiTheme.palette.common.white, 0.08)}`,
          color: muiTheme.palette.text.primary,
        }),
        head: ({ theme: muiTheme }) => ({
          color: muiTheme.palette.text.secondary,
          fontWeight: 600,
        }),
      },
    },
    MuiTabs: {
      styleOverrides: {
        indicator: {
          backgroundColor: THEME_TOKENS.palette.primary,
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: ({ theme: muiTheme }) => ({
          textTransform: 'none',
          fontWeight: 500,
          '&.Mui-selected': {
            color: muiTheme.palette.primary.main,
          },
        }),
      },
    },
  },
});
