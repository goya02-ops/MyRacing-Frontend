import { useState, useEffect, useCallback } from 'react';
import { User } from '../../../types/entities';
import { fetchEntities } from '../../../services/apiService.ts';

import { fetchRaceUsersByUserId } from '../../../services/raceUserService';
import { RaceUser } from '../../../types/entities';

export const useRaceUsers = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [raceUsers, setRaceUsers] = useState<RaceUser[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [loadingRaces, setLoadingRaces] = useState(false);
  const [usersError, setUsersError] = useState<string | null>(null);
  const [racesError, setRacesError] = useState<string | null>(null);
  const [usersReloadToken, setUsersReloadToken] = useState(0);
  const [racesReloadToken, setRacesReloadToken] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const loadUsers = async () => {
      try {
        const fetchedUsers: User[] = await fetchEntities(User);
        if (cancelled) return;
        const nonAdminUsers = fetchedUsers.filter((u) => u.type !== 'admin');
        setUsers(nonAdminUsers);
        setUsersError(null);
      } catch (error) {
        if (cancelled) return;
        console.error('Error al cargar usuarios:', error);
        setUsers([]);
        setUsersError(
          error instanceof Error
            ? error.message
            : 'No se pudieron cargar los usuarios.'
        );
      } finally {
        if (!cancelled) setLoadingUsers(false);
      }
    };
    void loadUsers();
    return () => {
      cancelled = true;
    };
  }, [usersReloadToken]);

  // 2. Cargar carreras cuando se selecciona un usuario
  useEffect(() => {
    let cancelled = false;
    const loadRaces = async () => {
      if (!selectedUserId) {
        setRaceUsers([]);
        setRacesError(null);
        return;
      }
      setLoadingRaces(true);
      setRacesError(null);
      try {
        const data = await fetchRaceUsersByUserId(selectedUserId);
        if (cancelled) return;
        setRaceUsers(data as RaceUser[]);
      } catch (error) {
        if (cancelled) return;
        console.error('Error cargando carreras:', error);
        setRaceUsers([]);
        setRacesError(
          error instanceof Error
            ? error.message
            : 'No se pudieron cargar las carreras del piloto.'
        );
      } finally {
        if (!cancelled) setLoadingRaces(false);
      }
    };
    void loadRaces();
    return () => {
      cancelled = true;
    };
  }, [selectedUserId, racesReloadToken]);

  const retryUsers = useCallback(() => {
    setLoadingUsers(true);
    setUsersError(null);
    setUsersReloadToken((prev) => prev + 1);
  }, []);

  const retryRaces = useCallback(() => {
    setRacesReloadToken((prev) => prev + 1);
  }, []);

  const handleUserSelect = (userId: number) => {
    setSelectedUserId((prevId) => (prevId === userId ? null : userId));
  };

  const selectedUser = users.find((u) => u.id === selectedUserId);

  return {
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
  };
};
