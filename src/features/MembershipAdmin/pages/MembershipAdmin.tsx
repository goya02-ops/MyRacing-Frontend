import { lazy, Suspense } from 'react';
import Button from '@mui/material/Button';
import { RiAddLine, RiHistoryLine } from '@remixicon/react';
import { useMembershipAdmin } from '../hooks/useMembershipAdmin';
import { AdminPanelShell } from '../../AdminDashboard/components/AdminPanelShell';
import { AdminSectionHeader } from '../../AdminDashboard/components/AdminSectionHeader';
import { AdminFormBox } from '../../AdminDashboard/components/AdminFormBox';
import { AdminErrorState } from '../../AdminDashboard/components/AdminErrorState';
import { AdminLoadingState } from '../../AdminDashboard/components/AdminLoadingState';

const MembershipForm = lazy(() => import('../components/MembershipForm'));
const MembershipHistory = lazy(() => import('../components/MembershipHistory'));

export default function MembershipAdmin() {
  const {
    memberships,
    editing,
    loading,
    isSaving,
    isError,
    error,
    refetch,
    showHistory,
    currentMembership,
    handleSave,
    handleCancel,
    handleToggleHistory,
    handleToggleForm,
  } = useMembershipAdmin();

  if (loading) {
    return <AdminLoadingState message="Cargando membresías..." />;
  }

  if (isError) {
    return (
      <AdminPanelShell>
        <AdminErrorState
          message="No se pudieron cargar las membresías"
          detail={error?.message}
          onRetry={refetch}
        />
      </AdminPanelShell>
    );
  }

  return (
    <AdminPanelShell className="space-y-6">
      <AdminSectionHeader
        title="Membresías"
        count={memberships.length}
        countLabel="registros"
        action={
          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              size="small"
              startIcon={<RiHistoryLine size={16} />}
              onClick={handleToggleHistory}
              variant={showHistory ? 'contained' : 'outlined'}
            >
              {showHistory ? 'Ocultar Historial' : 'Ver Historial'}
            </Button>

            <Button
              startIcon={!editing ? <RiAddLine size={16} /> : undefined}
              onClick={handleToggleForm}
              variant={editing ? 'outlined' : 'contained'}
            >
              {editing ? 'Cancelar Nuevo Valor' : 'Nuevo Valor'}
            </Button>
          </div>
        }
      />

      <AdminFormBox>
        <p className="font-sans text-xs font-medium text-[#B8AFA4]">
          Valor actual de membresía
        </p>
        {!currentMembership ? (
          <p className="mt-2 font-sans text-sm text-[#D6CEC2]">
            Aún no se cargó ninguna membresía
          </p>
        ) : (
          <div className="mt-2 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
            <p className="font-sans text-3xl font-semibold tracking-tight text-[#F6BB20]">
              ${currentMembership.price}
            </p>
            <p className="font-sans text-xs text-[#B8AFA4]">
              Vigente desde:{' '}
              {new Date(currentMembership.dateFrom).toLocaleString('es-AR', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}{' '}
              hs
            </p>
          </div>
        )}
      </AdminFormBox>

      {editing && (
        <Suspense
          fallback={
            <div className="p-4 text-center text-sm text-[#DAD2C8]/60">
              Cargando formulario...
            </div>
          }
        >
          <AdminFormBox
            title="Establecer Nuevo Valor"
            className="border-[#F6BB20]/30"
          >
            <MembershipForm
              key={editing?.id ?? 'new'}
              initial={editing}
              onCancel={handleCancel}
              onSave={handleSave}
              isSaving={isSaving}
            />
          </AdminFormBox>
        </Suspense>
      )}

      {showHistory && (
        <Suspense
          fallback={
            <div className="p-4 text-center text-sm text-[#DAD2C8]/60">
              Cargando historial...
            </div>
          }
        >
          <div className="space-y-3 border-t border-[#1F1D1A] pt-5">
            <h3 className="font-sans text-base font-semibold text-white">
              Historial de Valores
            </h3>
            <MembershipHistory memberships={memberships} />
          </div>
        </Suspense>
      )}
    </AdminPanelShell>
  );
}
