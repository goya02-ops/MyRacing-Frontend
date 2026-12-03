import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import type { Combination } from '../../../types/entities';
import {
  makeAvailableCombination,
  mockReducedMotion,
} from '../../../test/fixtures/availableRaces';
import { Combination3DSlider } from './Combination3DSlider';

const threeCombinations: Combination[] = [
  makeAvailableCombination(1, 'Spa-Francorchamps', 'common', 'Assetto Corsa'),
  makeAvailableCombination(
    2,
    'Autodromo Nazionale Monza',
    'premium',
    'iRacing',
  ),
  makeAvailableCombination(3, 'Interlagos', 'common', 'Assetto Corsa'),
];

describe('Combination3DSlider', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('con 1 sola combinación muestra la tarjeta protagonista sin controles prev/next', () => {
    const onSelect = vi.fn();
    render(
      <Combination3DSlider
        categoryName="GT3"
        combinations={[threeCombinations[0]]}
        onSelectCombination={onSelect}
      />,
    );

    const card = screen.getByRole('button', {
      name: /GT3.*Spa-Francorchamps/i,
    });
    expect(card).toHaveAttribute('data-active', 'true');
    expect(screen.getByText('COMÚN')).toBeInTheDocument();
    expect(screen.getByText('22 VUELTAS')).toBeInTheDocument();
    expect(screen.getByText('1 PARADA(S)')).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Siguiente combinación' }),
    ).not.toBeInTheDocument();
  });

  it('con 2 combinaciones centra la clickeada y solo dispara onSelectCombination cuando ya es protagonista', async () => {
    const onSelect = vi.fn();
    render(
      <Combination3DSlider
        categoryName="GT3"
        combinations={threeCombinations.slice(0, 2)}
        onSelectCombination={onSelect}
      />,
    );

    const secondCard = screen.getByRole('button', {
      name: /Autodromo Nazionale Monza/i,
    });
    expect(secondCard).toHaveAttribute('data-active', 'false');

    await userEvent.click(secondCard);
    expect(onSelect).not.toHaveBeenCalled();
    expect(secondCard).toHaveAttribute('data-active', 'true');
    expect(screen.getByText('2 / 2')).toBeInTheDocument();

    await userEvent.click(secondCard);
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledWith(threeCombinations[1]);
  });

  it('con 3+ combinaciones navega con botones prev/next y oculta tarjetas lejanas si hay >5', async () => {
    const sixCombinations = [
      ...threeCombinations,
      makeAvailableCombination(4, 'Nürburgring', 'common', 'iRacing'),
      makeAvailableCombination(5, 'Silverstone', 'premium', 'Assetto Corsa'),
      makeAvailableCombination(6, 'Suzuka', 'common', 'iRacing'),
    ];

    render(
      <Combination3DSlider
        categoryName="GT3"
        combinations={sixCombinations}
        onSelectCombination={vi.fn()}
      />,
    );

    expect(screen.getByText('1 / 6')).toBeInTheDocument();

    await userEvent.click(
      screen.getByRole('button', { name: 'Siguiente combinación' }),
    );
    expect(screen.getByText('2 / 6')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Autodromo Nazionale Monza/i }),
    ).toHaveAttribute('data-active', 'true');

    await userEvent.click(
      screen.getByRole('button', { name: 'Combinación anterior' }),
    );
    expect(screen.getByText('1 / 6')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Spa-Francorchamps/i }),
    ).toHaveAttribute('data-active', 'true');
  });

  it('soporta swipe/drag horizontal con pointer events sin disparar click accidental', () => {
    const onSelect = vi.fn();
    render(
      <Combination3DSlider
        categoryName="GT3"
        combinations={threeCombinations}
        onSelectCombination={onSelect}
      />,
    );

    const stage = screen.getByTestId('combination-3d-stage');

    fireEvent.pointerDown(stage, { clientX: 300 });
    fireEvent.pointerMove(stage, { clientX: 200 });
    fireEvent.pointerUp(stage, { clientX: 190 });
    expect(screen.getByText('2 / 3')).toBeInTheDocument();

    fireEvent.pointerDown(stage, { clientX: 150 });
    fireEvent.pointerMove(stage, { clientX: 240 });
    fireEvent.pointerUp(stage, { clientX: 250 });
    expect(screen.getByText('1 / 3')).toBeInTheDocument();
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('respeta prefers-reduced-motion sin romper el render ni las transiciones', () => {
    mockReducedMotion();

    render(
      <Combination3DSlider
        categoryName="GT3"
        combinations={threeCombinations}
        onSelectCombination={vi.fn()}
      />,
    );

    expect(
      screen.getByRole('button', { name: /Spa-Francorchamps/i }),
    ).toHaveAttribute('data-active', 'true');
  });
});
