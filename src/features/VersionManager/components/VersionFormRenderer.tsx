import { lazy, Suspense } from 'react';
import {
  Category,
  Circuit,
  CategoryVersion,
  CircuitVersion,
} from '../../../types/entities';
import type { EntityVersionValues } from '../../../components/forms/EntityVersionForm';
import { AdminFormBox } from '../../AdminDashboard/components/AdminFormBox';

const EntityVersionForm = lazy(
  () => import('../../../components/forms/EntityVersionForm')
);

interface VersionFormRendererProps {
  readonly editingVersion: CategoryVersion | CircuitVersion | null;
  readonly isCreatingVersion: boolean;
  readonly isCategory: boolean;
  readonly categories: Category[];
  readonly circuits: Circuit[];
  readonly onSaveCategoryVersion: (v: CategoryVersion) => void;
  readonly onSaveCircuitVersion: (v: CircuitVersion) => void;
  readonly handleCancelVersion: () => void;
  readonly isSaving?: boolean;
}

export function VersionFormRenderer({
  editingVersion,
  isCreatingVersion,
  isCategory,
  categories,
  circuits,
  onSaveCategoryVersion,
  onSaveCircuitVersion,
  handleCancelVersion,
  isSaving,
}: Readonly<VersionFormRendererProps>) {
  if (!editingVersion) return null;

  const handleSave = (version: EntityVersionValues) => {
    if (isCategory) {
      onSaveCategoryVersion(version as CategoryVersion);
    } else {
      onSaveCircuitVersion(version as CircuitVersion);
    }
  };

  return (
    <Suspense
      fallback={
        <div className="p-4 text-center text-sm text-[#DAD2C8]/60">
          Cargando...
        </div>
      }
    >
      <AdminFormBox
        title={`${isCreatingVersion ? 'Crear' : 'Editar'} Versión`}
        className="border-[#F6BB20]/30"
      >
        <EntityVersionForm
          key={editingVersion.id ?? 'new'}
          kind={isCategory ? 'category' : 'circuit'}
          initial={editingVersion}
          options={isCategory ? categories : circuits}
          onSave={handleSave}
          onCancel={handleCancelVersion}
          isSaving={isSaving}
        />
      </AdminFormBox>
    </Suspense>
  );
}
