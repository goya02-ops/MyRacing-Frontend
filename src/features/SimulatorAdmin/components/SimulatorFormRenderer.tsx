import { lazy, Suspense } from 'react';
import { Simulator } from '../../../types/entities';
import { AdminFormBox } from '../../AdminDashboard/components/AdminFormBox';

const SimulatorForm = lazy(() => import('./SimulatorForm'));

interface FormRendererProps {
  readonly formRef: React.RefObject<HTMLDivElement | null>;
  readonly editingSimulator: Simulator | null;
  readonly isCreatingSimulator: boolean;
  readonly onSave: (sim: Simulator) => void;
  readonly onCancel: () => void;
  readonly isSaving?: boolean;
}

export function SimulatorFormRenderer({
  formRef,
  editingSimulator,
  isCreatingSimulator,
  onSave,
  onCancel,
  isSaving,
}: Readonly<FormRendererProps>) {
  if (!editingSimulator) return null;

  return (
    <div ref={formRef as React.RefObject<HTMLDivElement>}>
      <AdminFormBox
        title={
          isCreatingSimulator
            ? 'Crear Nuevo'
            : `Editar Simulador: ${editingSimulator?.name}`
        }
      >
        <Suspense
          fallback={
            <div className="p-4 text-center text-sm text-[#DAD2C8]/60">
              Cargando...
            </div>
          }
        >
          <SimulatorForm
            key={editingSimulator.id ?? 'new'}
            initial={editingSimulator}
            onCancel={onCancel}
            onSave={onSave}
            isSaving={isSaving}
          />
        </Suspense>
      </AdminFormBox>
    </div>
  );
}
