import { useMemo } from 'react';
import { useUserRacesPage } from '../hooks/useUserRacesPage';
import { UserRacesFilterProvider } from '../../../context/UserRacesFilterContext.tsx';
import { AdminPanelShell } from '../../AdminDashboard/components/AdminPanelShell';
import { AdminSectionHeader } from '../../AdminDashboard/components/AdminSectionHeader';
import { AdminErrorState } from '../../AdminDashboard/components/AdminErrorState';
import { AdminLoadingState } from '../../AdminDashboard/components/AdminLoadingState';
import UserListPanel from '../components/UserListPanel';
import { RaceResultsPanel } from '../components/RaceResultPanel.tsx';

export default function UserRacesAdmin() {
  const {
    users,
    selectedUserId,
    raceUsers,
    loadingUsers,
    loadingRaces,
    usersError,
    racesError,
    retryUsers,
    retryRaces,
    handleUserSelect,
    selectedUser,
    userSearchTerm,
    setUserSearchTerm,
    minFinishPosition,
    setMinFinishPosition,
    raceDateFrom,
    setRaceDateFrom,
    filteredRaceUsers,
  } = useUserRacesPage();

  const filterValue = useMemo(
    () => ({
      minFinishPosition,
      setMinFinishPosition,
      raceDateFrom,
      setRaceDateFrom,
    }),
    [minFinishPosition, setMinFinishPosition, raceDateFrom, setRaceDateFrom]
  );

  if (loadingUsers) {
    return <AdminLoadingState message="Cargando usuarios..." />;
  }

  if (usersError) {
    return (
      <AdminPanelShell>
        <AdminErrorState
          message="No se pudieron cargar los pilotos"
          detail={usersError}
          onRetry={retryUsers}
        />
      </AdminPanelShell>
    );
  }

  return (
    <AdminPanelShell className="space-y-6">
      <AdminSectionHeader
        title="Carreras por Usuario"
        count={users.length}
        countLabel="pilotos"
      />

      <div className="flex flex-col gap-6 md:flex-row">
        <UserListPanel
          users={users}
          selectedUserId={selectedUserId}
          handleUserSelect={handleUserSelect}
          userSearchTerm={userSearchTerm}
          setUserSearchTerm={setUserSearchTerm}
        />

        <UserRacesFilterProvider value={filterValue}>
          <RaceResultsPanel
            selectedUser={selectedUser}
            loadingRaces={loadingRaces}
            racesError={racesError}
            onRetryRaces={retryRaces}
            raceUsers={raceUsers}
            filteredRaceUsers={filteredRaceUsers}
          />
        </UserRacesFilterProvider>
      </div>
    </AdminPanelShell>
  );
}
