import { useAdminSection } from '../hooks/useAdminSection';
import AdminSectionSwitcher from '../components/AdminSectionSwitcher';
import AdminSectionRenderer from '../components/AdminSectionRenderer';

export default function AdminDashboard() {
  const { activeSection, setActiveSection } = useAdminSection();

  return (
    <div className="space-y-6 text-[#DAD2C8]">
      <h1 className="sr-only">Panel de Administración</h1>

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <AdminSectionSwitcher
          active={activeSection}
          onChange={setActiveSection}
        />

        <div className="w-full min-w-0 flex-1">
          <AdminSectionRenderer section={activeSection} />
        </div>
      </div>
    </div>
  );
}
