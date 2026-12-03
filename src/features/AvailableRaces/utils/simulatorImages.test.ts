import { describe, expect, it } from 'vitest';
import {
  getSimulatorMonogram,
  resolveSimulatorImageFromMap,
  slugifySimulatorKey,
} from './simulatorImages';

describe('slugifySimulatorKey', () => {
  it('normaliza mayúsculas, tildes y espacios', () => {
    expect(slugifySimulatorKey('Assetto Corsa Competizione')).toBe(
      'assetto-corsa-competizione',
    );
  });
});

describe('getSimulatorMonogram', () => {
  it('genera siglas para nombres compuestos y abreviación para una sola palabra', () => {
    expect(getSimulatorMonogram('Assetto Corsa Competizione')).toBe('ACC');
    expect(getSimulatorMonogram('iRacing')).toBe('IRA');
    expect(getSimulatorMonogram('   ')).toBe('SIM');
  });
});

describe('resolveSimulatorImageFromMap', () => {
  const imageMap = {
    '../../../assets/simulators/assetto-corsa.jpg': '/assets/assetto-corsa.jpg',
    '../../../assets/simulators/assetto-corsa-competizione.webp':
      '/assets/assetto-corsa-competizione.webp',
    '../../../assets/simulators/iracing.png': '/assets/iracing.png',
    '../../../assets/simulators/lmu.jpg': '/assets/lmu.jpg',
  };

  it('devuelve null cuando no hay imágenes o no coincide ninguna', () => {
    expect(resolveSimulatorImageFromMap('iRacing', {})).toBeNull();
    expect(resolveSimulatorImageFromMap('rFactor 2', imageMap)).toBeNull();
  });

  it('prioriza coincidencia exacta por nombre sin confundir assetto-corsa con assetto-corsa-competizione', () => {
    expect(
      resolveSimulatorImageFromMap('Assetto Corsa Competizione', imageMap),
    ).toBe('/assets/assetto-corsa-competizione.webp');
    expect(resolveSimulatorImageFromMap('Assetto Corsa', imageMap)).toBe(
      '/assets/assetto-corsa.jpg',
    );
  });

  it('resuelve por siglas y coincidencia parcial', () => {
    expect(resolveSimulatorImageFromMap('Le Mans Ultimate', imageMap)).toBe(
      '/assets/lmu.jpg',
    );
    expect(
      resolveSimulatorImageFromMap('iRacing Motorsport Sim', imageMap),
    ).toBe('/assets/iracing.png');
  });
});
