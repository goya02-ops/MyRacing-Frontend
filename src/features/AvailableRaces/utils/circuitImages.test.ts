import { describe, expect, it } from 'vitest';
import type { Combination } from '../../../types/entities';
import {
  resolveCategoryCircuitImageFromMap,
  resolveCircuitImageFromMap,
  resolveCombinationCircuitImageFromMap,
  slugifyCircuitKey,
} from './circuitImages';

describe('slugifyCircuitKey', () => {
  it('normaliza mayúsculas, tildes y espacios', () => {
    expect(slugifyCircuitKey('Autódromo José Carlos Pace (Interlagos)')).toBe(
      'autodromo-jose-carlos-pace-interlagos',
    );
  });
});

describe('resolveCircuitImageFromMap', () => {
  const imageMap = {
    '../../../assets/circuits/spa.webp': '/assets/spa.webp',
    '../../../assets/circuits/monza.jpg': '/assets/monza.jpg',
    '../../../assets/circuits/nurburgring-gp.png': '/assets/nurburgring-gp.png',
    '../../../assets/circuits/pista-generica.jpg': '/assets/pista-generica.jpg',
  };

  it('devuelve null cuando no hay imágenes disponibles', () => {
    expect(
      resolveCircuitImageFromMap(
        { id: 1, denomination: 'Monza', abbreviation: 'MNZ' },
        0,
        {},
      ),
    ).toBeNull();
  });

  it('prioriza coincidencia exacta por abreviación', () => {
    expect(
      resolveCircuitImageFromMap(
        { id: 1, denomination: 'Spa-Francorchamps', abbreviation: 'SPA' },
        0,
        imageMap,
      ),
    ).toBe('/assets/spa.webp');
  });

  it('coincide por denominación normalizada o parcial', () => {
    expect(
      resolveCircuitImageFromMap(
        { id: 2, denomination: 'Nürburgring GP', abbreviation: 'NRB' },
        1,
        imageMap,
      ),
    ).toBe('/assets/nurburgring-gp.png');

    expect(
      resolveCircuitImageFromMap(
        {
          id: 3,
          denomination: 'Autodromo Nazionale Monza',
          abbreviation: 'MNZ',
        },
        2,
        imageMap,
      ),
    ).toBe('/assets/monza.jpg');
  });

  it('rota determinísticamente sobre el pool cuando no hay coincidencia por nombre', () => {
    const first = resolveCircuitImageFromMap(
      { id: 10, denomination: 'Suzuka', abbreviation: 'SZK' },
      0,
      imageMap,
    );
    const second = resolveCircuitImageFromMap(
      { id: 11, denomination: 'Silverstone', abbreviation: 'SIL' },
      1,
      imageMap,
    );

    expect(first).toBeTruthy();
    expect(second).toBeTruthy();
    expect(first).not.toBe(second);
    expect(
      resolveCircuitImageFromMap(
        { id: 10, denomination: 'Suzuka', abbreviation: 'SZK' },
        0,
        imageMap,
      ),
    ).toBe(first);
  });
});

describe('resolveCategoryCircuitImageFromMap', () => {
  const imageMap = {
    '../../../assets/circuits/spa.jpg': '/assets/spa.jpg',
    '../../../assets/circuits/monza.jpg': '/assets/monza.jpg',
  };

  const makeComb = (
    id: number,
    circuitName: string,
    abbreviation: string,
  ): Combination =>
    ({
      id,
      circuitVersion: {
        id: id * 10,
        status: 'active',
        simulator: { id: 1, name: 'Assetto Corsa', status: 'active' },
        circuit: {
          id: id * 100,
          denomination: circuitName,
          abbreviation,
          description: '',
        },
      },
    }) as Combination;

  it('devuelve null cuando no hay imágenes disponibles', () => {
    expect(
      resolveCategoryCircuitImageFromMap(
        { id: 1, combinations: [makeComb(1, 'Monza', 'MNZ')] },
        0,
        {},
      ),
    ).toBeNull();
  });

  it('usa la foto del circuito coincidente de la primera combinación de la categoría', () => {
    const result = resolveCategoryCircuitImageFromMap(
      {
        id: 1,
        combinations: [
          makeComb(1, 'Autodromo Nazionale Monza', 'MNZ'),
          makeComb(2, 'Circuit de Spa-Francorchamps', 'SPA'),
        ],
      },
      0,
      imageMap,
    );

    expect(result).toBe('/assets/monza.jpg');
  });

  it('busca en las siguientes combinaciones si la primera no tiene foto propia y rota al pool si ninguna coincide', () => {
    const secondMatches = resolveCategoryCircuitImageFromMap(
      {
        id: 2,
        combinations: [
          makeComb(1, 'Circuito Sin Foto', 'CSF'),
          makeComb(2, 'Spa-Francorchamps', 'SPA'),
        ],
      },
      0,
      imageMap,
    );
    expect(secondMatches).toBe('/assets/spa.jpg');

    const poolFirst = resolveCategoryCircuitImageFromMap(
      { id: 10, combinations: [makeComb(1, 'Interlagos', 'INT')] },
      0,
      imageMap,
    );
    const poolSecond = resolveCategoryCircuitImageFromMap(
      { id: 11, combinations: [makeComb(2, 'Silverstone', 'SIL')] },
      1,
      imageMap,
    );
    expect(poolFirst).toBeTruthy();
    expect(poolSecond).toBeTruthy();
    expect(poolFirst).not.toBe(poolSecond);
  });

  it('resuelve la foto puntual de cada combinación y soporta abreviación por prefijo (ej. MON -> monza)', () => {
    const spaComb = makeComb(1, 'Spa-Francorchamps', 'SPA');
    const monzaComb = makeComb(2, 'Circuito Italiano', 'MON');

    expect(
      resolveCombinationCircuitImageFromMap(spaComb, 0, imageMap),
    ).toBe('/assets/spa.jpg');
    expect(
      resolveCombinationCircuitImageFromMap(monzaComb, 0, imageMap),
    ).toBe('/assets/monza.jpg');
  });

  it('resuelve foto específica por categoría (ej. carretera para Turismo Carretera) sin fallback', async () => {
    const { resolveCategoryImageFromMap } = await import('./circuitImages');
    const categoryMap = {
      '../../../assets/categories/carretera.webp': '/assets/carretera.webp',
    };

    expect(
      resolveCategoryImageFromMap(
        { denomination: 'Turismo Carretera', abbreviation: 'TC' },
        categoryMap,
      ),
    ).toBe('/assets/carretera.webp');

    expect(
      resolveCategoryImageFromMap(
        { denomination: 'GT3', abbreviation: 'GT3' },
        categoryMap,
      ),
    ).toBeNull();
  });
});
