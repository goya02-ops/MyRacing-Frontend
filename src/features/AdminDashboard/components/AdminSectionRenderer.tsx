import { lazy, Suspense, type ReactNode } from 'react';
import type { AdminSection } from '../hooks/useAdminSection';
import { AdminLoadingState } from './AdminLoadingState';

const CategoryAdmin = lazy(
  () => import('../../CategoryAdmin/pages/CategoryAdmin')
);
const CircuitAdmin = lazy(
  () => import('../../CircuitAdmin/pages/CircuitAdmin')
);
const CombinationAdmin = lazy(
  () => import('../../CombinationAdmin/pages/CombinationAdmin')
);
const MembershipAdmin = lazy(
  () => import('../../MembershipAdmin/pages/MembershipAdmin')
);
const SimulatorAdmin = lazy(
  () => import('../../SimulatorAdmin/pages/SimulatorAdmin')
);
const UserAdmin = lazy(() => import('../../UserAdmin/pages/UserAdmin'));
const UserRacesAdmin = lazy(
  () => import('../../UserRacesAdmin/pages/UserRacesAdmin')
);

interface AdminSectionRendererProps {
  readonly section: AdminSection;
}

const SECTION_COMPONENTS: Record<AdminSection, () => ReactNode> = {
  categories: () => <CategoryAdmin />,
  circuits: () => <CircuitAdmin />,
  combinations: () => <CombinationAdmin />,
  memberships: () => <MembershipAdmin />,
  simulators: () => <SimulatorAdmin />,
  users: () => <UserAdmin />,
  races: () => <UserRacesAdmin />,
};

const SECTION_NAMES: Record<AdminSection, string> = {
  categories: 'Categorías',
  circuits: 'Circuitos',
  combinations: 'Combinaciones',
  memberships: 'Membresías',
  simulators: 'Simuladores',
  users: 'Usuarios',
  races: 'Carreras por Usuario',
};

export default function AdminSectionRenderer({
  section,
}: Readonly<AdminSectionRendererProps>) {
  const renderSection = SECTION_COMPONENTS[section];

  return (
    <Suspense
      fallback={
        <AdminLoadingState
          message={`Cargando sección de ${SECTION_NAMES[section]}...`}
        />
      }
    >
      {renderSection ? renderSection() : <div>Sección no encontrada</div>}
    </Suspense>
  );
}
