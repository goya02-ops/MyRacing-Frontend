import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import CombinationFilterPanel from './CombinationFilterPanel';
import { useCombinationFilters } from '../hooks/useCombinationFilters';
import { CombinationAdminProvider } from '../../../context/CombinationAdminContext';
import {
  combinationFixture,
  makeCombinationAdminContextValue,
} from '../../../test/fixtures/combinationAdmin';
import type { Combination } from '../../../types/entities';

const combinations: Combination[] = [
  combinationFixture({ id: 1, userType: 'common' }),
  combinationFixture({ id: 2, userType: 'premium' }),
  combinationFixture({ id: 3, userType: 'common' }),
];

// Se ejercita el hook real junto al panel: el valor del filtro sale de la
// opción que elige el usuario, no de un valor armado a mano en el test.
function FilterHarness({ list }: { list: Combination[] }) {
  const filters = useCombinationFilters(list);
  return (
    <>
      <CombinationFilterPanel filters={filters} />
      <ul aria-label="Resultado">
        {filters.filteredList.map((comb) => (
          <li key={comb.id}>{`combinación ${comb.id}`}</li>
        ))}
      </ul>
    </>
  );
}

function renderPanel() {
  render(
    <CombinationAdminProvider value={makeCombinationAdminContextValue()}>
      <FilterHarness list={combinations} />
    </CombinationAdminProvider>,
  );
}

function userTypeTrigger() {
  const field = screen.getByText('Tipo Usuario').parentElement;
  if (!field) throw new Error('No se encontró el campo "Tipo Usuario"');
  return within(field).getByRole('combobox');
}

async function chooseUserType(label: string) {
  await userEvent.click(userTypeTrigger());
  await userEvent.click(screen.getByRole('option', { name: label }));
}

function visibleCombinations() {
  return within(screen.getByRole('list', { name: 'Resultado' }))
    .queryAllByRole('listitem')
    .map((item) => item.textContent);
}

describe('CombinationFilterPanel: filtro por tipo de usuario', () => {
  afterEach(() => cleanup());

  it('ofrece las opciones visibles "Común" y "Premium"', async () => {
    renderPanel();

    await userEvent.click(userTypeTrigger());

    expect(screen.getByRole('option', { name: 'Común' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Premium' })).toBeInTheDocument();
  });

  it('sin filtro muestra todas las combinaciones', () => {
    renderPanel();

    expect(visibleCombinations()).toEqual([
      'combinación 1',
      'combinación 2',
      'combinación 3',
    ]);
  });

  it('filtrar por "Premium" deja solo las combinaciones "premium"', async () => {
    renderPanel();

    await chooseUserType('Premium');

    expect(userTypeTrigger()).toHaveTextContent('Premium');
    expect(visibleCombinations()).toEqual(['combinación 2']);
  });

  it('filtrar por "Común" deja solo las combinaciones "common"', async () => {
    renderPanel();

    await chooseUserType('Común');

    expect(userTypeTrigger()).toHaveTextContent('Común');
    expect(visibleCombinations()).toEqual(['combinación 1', 'combinación 3']);
  });
});
