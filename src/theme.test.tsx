import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import Card from '@mui/material/Card';
import TextField from '@mui/material/TextField';
import { THEME_TOKENS, theme } from './theme.ts';

describe('MUI theme foundation', () => {
  it('configura dark mode fijo y tokens centralizados de paleta', () => {
    expect(theme.palette.mode).toBe('dark');
    expect(theme.palette.primary.main).toBe(THEME_TOKENS.palette.primary);
    expect(theme.palette.background.default).toBe(
      THEME_TOKENS.palette.backgroundDefault
    );
  });

  it('renderiza Card variant="glass" y TextField bajo ThemeProvider', () => {
    render(
      <ThemeProvider theme={theme}>
        <Card variant="glass">Glass Card</Card>
        <TextField label="Piloto" />
      </ThemeProvider>
    );

    expect(screen.getByText('Glass Card')).toBeInTheDocument();
    expect(screen.getByLabelText('Piloto')).toBeInTheDocument();
  });
});
