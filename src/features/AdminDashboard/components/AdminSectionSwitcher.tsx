import { Link } from 'react-router-dom';
import {
  type RemixiconComponentType,
  RiFlagLine,
  RiGamepadLine,
  RiPriceTag3Line,
  RiRoadMapLine,
  RiShuffleLine,
  RiUserLine,
  RiVipCrownLine,
} from '@remixicon/react';
import type { AdminSection } from '../hooks/useAdminSection';
import { ADMIN_PANEL_SURFACE_CLASS } from './adminTableStyles';

interface AdminSectionSwitcherProps {
  readonly active: AdminSection;
  readonly onChange?: (section: AdminSection) => void;
}

interface SectionNavItem {
  readonly key: AdminSection;
  readonly label: string;
  readonly icon: RemixiconComponentType;
}

interface SectionGroup {
  readonly group: string;
  readonly items: SectionNavItem[];
}

const SECTION_GROUPS: SectionGroup[] = [
  {
    group: 'Operación',
    items: [
      { key: 'combinations', label: 'Combinaciones', icon: RiShuffleLine },
      { key: 'races', label: 'Carreras por Usuario', icon: RiFlagLine },
    ],
  },
  {
    group: 'Catálogo',
    items: [
      { key: 'simulators', label: 'Simuladores', icon: RiGamepadLine },
      { key: 'categories', label: 'Categorías', icon: RiPriceTag3Line },
      { key: 'circuits', label: 'Circuitos', icon: RiRoadMapLine },
    ],
  },
  {
    group: 'Negocio',
    items: [
      { key: 'users', label: 'Usuarios', icon: RiUserLine },
      { key: 'memberships', label: 'Membresías', icon: RiVipCrownLine },
    ],
  },
];

const ALL_ITEMS: SectionNavItem[] = SECTION_GROUPS.flatMap((g) => g.items);

export default function AdminSectionSwitcher({
  active,
}: Readonly<AdminSectionSwitcherProps>) {
  return (
    <>
      <nav
        aria-label="Secciones de administración"
        className={`flex flex-wrap gap-1.5 p-2 lg:hidden ${ADMIN_PANEL_SURFACE_CLASS}`}
      >
        {ALL_ITEMS.map(({ key, label, icon: Icon }) => {
          const isActive = active === key;
          return (
            <Link
              key={key}
              to={`?section=${key}`}
              aria-current={isActive ? 'page' : undefined}
              className={`flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 font-sans text-xs font-medium no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F6BB20] ${
                isActive
                  ? 'bg-[#F6BB20] !text-[#0A0A09] hover:!text-[#0A0A09] font-semibold'
                  : 'text-[#D6CEC2] transition-colors hover:bg-[#151412] hover:text-white'
              }`}
            >
              <Icon size={15} aria-hidden="true" />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>

      <aside className="hidden w-60 shrink-0 lg:block">
        <nav
          aria-label="Menú lateral de administración"
          className={`sticky top-6 space-y-4 p-3 ${ADMIN_PANEL_SURFACE_CLASS}`}
        >
          {SECTION_GROUPS.map(({ group, items }) => (
            <div key={group}>
              <p className="px-2.5 pb-1.5 pt-1 font-sans text-xs font-medium text-[#A89F94]">
                {group}
              </p>
              <div className="space-y-0.5">
                {items.map(({ key, label, icon: Icon }) => {
                  const isActive = active === key;
                  return (
                    <Link
                      key={key}
                      to={`?section=${key}`}
                      aria-current={isActive ? 'page' : undefined}
                      className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left font-sans text-sm no-underline transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F6BB20] ${
                        isActive
                          ? 'bg-[#F6BB20]/15 font-medium text-[#F6BB20]'
                          : 'text-[#D6CEC2] hover:bg-[#151412] hover:text-white'
                      }`}
                    >
                      <Icon
                        size={17}
                        aria-hidden="true"
                        className={isActive ? 'text-[#F6BB20]' : 'text-[#A89F94]'}
                      />
                      <span className="truncate">{label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </aside>
    </>
  );
}
