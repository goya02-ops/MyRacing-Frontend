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

interface AdminSectionSwitcherProps {
  readonly active: AdminSection;
  readonly onChange: (section: AdminSection) => void;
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
  onChange,
}: Readonly<AdminSectionSwitcherProps>) {
  return (
    <>
      <nav
        aria-label="Secciones de administración"
        className="flex gap-1.5 overflow-x-auto rounded-xl border border-white/[0.12] bg-black p-2 lg:hidden"
      >
        {ALL_ITEMS.map(({ key, label, icon: Icon }) => {
          const isActive = active === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onChange(key)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 font-poppins text-xs font-medium transition-colors ${
                isActive
                  ? 'bg-[#F6BB20] text-[#050608] font-semibold'
                  : 'text-[#DAD2C8]/75 hover:bg-white/[0.04] hover:text-white'
              }`}
            >
              <Icon size={15} />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>

      <aside className="hidden w-60 shrink-0 lg:block">
        <nav
          aria-label="Menú lateral de administración"
          className="sticky top-6 space-y-4 rounded-xl border border-white/[0.12] bg-black p-3"
        >
          {SECTION_GROUPS.map(({ group, items }) => (
            <div key={group}>
              <p className="px-2.5 pb-1.5 pt-1 font-poppins text-[10px] font-semibold uppercase tracking-[0.14em] text-[#DAD2C8]/45">
                {group}
              </p>
              <div className="space-y-0.5">
                {items.map(({ key, label, icon: Icon }) => {
                  const isActive = active === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => onChange(key)}
                      aria-current={isActive ? 'page' : undefined}
                      className={`flex w-full items-center gap-2.5 rounded-lg border-l-2 px-2.5 py-2 text-left font-poppins text-sm transition-colors ${
                        isActive
                          ? 'border-[#F6BB20] bg-[#F6BB20]/10 font-medium text-[#F6BB20]'
                          : 'border-transparent text-[#DAD2C8]/75 hover:bg-white/[0.04] hover:text-white'
                      }`}
                    >
                      <Icon
                        size={17}
                        className={isActive ? 'text-[#F6BB20]' : 'text-[#DAD2C8]/55'}
                      />
                      <span className="truncate">{label}</span>
                    </button>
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
