import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { MonzaLogo } from './MonzaLogo';

describe('MonzaLogo', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('renderiza el trazado de Monza con animación del punto por defecto', () => {
    const { container } = render(<MonzaLogo />);

    const svg = container.querySelector('svg');
    expect(svg).toBeInTheDocument();
    expect(container.querySelectorAll('animateMotion')).toHaveLength(2);
  });

  it('muestra un punto estático cuando prefers-reduced-motion está activo', () => {
    vi.spyOn(window, 'matchMedia').mockReturnValue({
      matches: true,
      media: '(prefers-reduced-motion: reduce)',
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    } as unknown as MediaQueryList);

    const { container } = render(<MonzaLogo />);

    expect(container.querySelectorAll('animateMotion')).toHaveLength(0);
    expect(container.querySelector('circle')).toBeInTheDocument();
  });
});
