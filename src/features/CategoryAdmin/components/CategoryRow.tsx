import { Category } from '../../../types/entities';
import { CatalogEntityRow } from '../../AdminDashboard/components/CatalogEntityRow';

interface CategoryRowProps {
  readonly category: Category;
  readonly editing: Category | null;
  readonly isCreating: boolean;
  readonly isSaving?: boolean;
  readonly handleEditCategory: (category: Category) => void;
  readonly handleCancel: () => void;
  readonly handleSave: (category: Category) => void;
}

export function CategoryRow({
  category,
  editing,
  isCreating,
  isSaving,
  handleEditCategory,
  handleCancel,
  handleSave,
}: Readonly<CategoryRowProps>) {
  return (
    <CatalogEntityRow
      entity={category}
      kind="category"
      editTitle="Editar Categoría"
      editing={editing}
      isCreating={isCreating}
      isSaving={isSaving}
      onEdit={handleEditCategory}
      onCancel={handleCancel}
      onSave={handleSave}
    />
  );
}
