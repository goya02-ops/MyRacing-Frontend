import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act, cleanup } from '@testing-library/react';

import { useCombinationAdminPage } from './useCombinationAdminPage';
import { toast } from '../../../components/ui/useToast.ts';
import { Combination } from '../../../types/entities';

// `vi.hoisted` permite compartir el spy de guardado con la fábrica de mock,
// que Vitest eleva por encima de las declaraciones del archivo.
const mocks = vi.hoisted(() => ({
  genericHandleSave: vi.fn(),
  fetchAllEntityPages: vi.fn(),
  list: [
    {
      id: 1,
      dateFrom: '2026-01-01',
      dateTo: '2026-01-31',
      categoryVersion: { id: 10 },
      circuitVersion: { id: 20 },
    },
  ],
}));

vi.mock('./useCombinationAdmin', () => ({
  useCombinationAdmin: () => ({
    list: mocks.list,
    total: mocks.list.length,
    editing: null,
    loading: false,
    hasNextPage: false,
    isFetchingNextPage: false,
    loadMore: vi.fn(),
    handleSave: mocks.genericHandleSave,
    handleCancel: vi.fn(),
    handleNew: vi.fn(),
    handleEdit: vi.fn(),
  }),
}));

vi.mock('../../../services/apiService', () => ({
  fetchAllEntityPages: mocks.fetchAllEntityPages,
}));

vi.mock('../../../components/ui/useToast.ts', () => ({
  toast: vi.fn(),
}));

const mockToast = vi.mocked(toast);

describe('useCombinationAdminPage.handleSave (contrato: toast en lugar de alert)', () => {
  beforeEach(() => {
    mocks.genericHandleSave.mockReset();
    mocks.fetchAllEntityPages.mockReset();
    mocks.fetchAllEntityPages.mockResolvedValue(mocks.list);
    mockToast.mockReset();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('combinación duplicada: avisa con toast warning y no delega el guardado', async () => {
    const duplicated = {
      dateFrom: '2026-01-01',
      dateTo: '2026-01-31',
      categoryVersion: { id: 10 },
      circuitVersion: { id: 20 },
    } as unknown as Combination;

    const { result } = renderHook(() => useCombinationAdminPage());

    await act(async () => {
      await result.current.handleSave(duplicated);
    });

    expect(mockToast).toHaveBeenCalledWith({
      variant: 'warning',
      title: 'Combinación duplicada',
      description: 'Esta combinación ya existe con las mismas fechas.',
    });
    expect(mocks.genericHandleSave).not.toHaveBeenCalled();
  });

  it('detecta duplicados que están fuera de la página cargada', async () => {
    const unloaded = {
      id: 99,
      dateFrom: '2026-02-01',
      dateTo: '2026-02-28',
      categoryVersion: { id: 10 },
      circuitVersion: { id: 20 },
    };
    mocks.fetchAllEntityPages.mockResolvedValue([...mocks.list, unloaded]);

    const duplicated = {
      dateFrom: '2026-02-01',
      dateTo: '2026-02-28',
      categoryVersion: { id: 10 },
      circuitVersion: { id: 20 },
    } as unknown as Combination;

    const { result } = renderHook(() => useCombinationAdminPage());

    await act(async () => {
      await result.current.handleSave(duplicated);
    });

    expect(mockToast).toHaveBeenCalledWith(
      expect.objectContaining({ variant: 'warning' })
    );
    expect(mocks.genericHandleSave).not.toHaveBeenCalled();
  });
});
