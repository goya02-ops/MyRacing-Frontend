import React, { useMemo } from 'react';
import { RiCloseLine, RiSearchLine } from '@remixicon/react';
import { User } from '../../../types/entities';

interface UserListPanelProps {
  readonly users: User[];
  readonly selectedUserId: number | null;
  readonly handleUserSelect: (userId: number) => void;
  readonly userSearchTerm: string;
  readonly setUserSearchTerm: (term: string) => void;
}

const UserListPanel: React.FC<UserListPanelProps> = ({
  users,
  selectedUserId,
  handleUserSelect,
  userSearchTerm,
  setUserSearchTerm,
}) => {
  const filteredUsers = useMemo(() => {
    if (!userSearchTerm) return users;
    const term = userSearchTerm.toLowerCase();
    return users.filter(
      (user) =>
        user.userName.toLowerCase().includes(term) ||
        user.realName.toLowerCase().includes(term)
    );
  }, [users, userSearchTerm]);

  return (
    <div className="flex-none md:w-72 md:border-r md:border-[#1F1D1A] md:pr-6">
      <h3 className="mb-3 font-sans text-sm font-semibold text-[#D6CEC2]">
        Pilotos
      </h3>

      <div className="relative mb-4">
        <RiSearchLine
          size={16}
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#A89F94]"
        />
        <input
          type="search"
          aria-label="Buscar por usuario o nombre"
          placeholder="Buscar piloto..."
          className="w-full rounded-lg border border-[#1F1D1A] bg-[#0F0E0D] py-2 pl-9 pr-8 font-sans text-sm text-white placeholder-[#A89F94] transition-colors focus-visible:border-[#F6BB20] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F6BB20]/40"
          value={userSearchTerm}
          onChange={(e) => setUserSearchTerm(e.target.value)}
        />

        {userSearchTerm && (
          <button
            type="button"
            onClick={() => setUserSearchTerm('')}
            className="absolute right-0 top-0 flex h-full w-8 items-center justify-center rounded-r-lg text-[#B8AFA4] transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F6BB20]"
            aria-label="Limpiar búsqueda de usuario"
          >
            <RiCloseLine size={16} />
          </button>
        )}
      </div>

      <div className="max-h-[55vh] space-y-1.5 overflow-y-auto hero-scroll pr-1">
        {filteredUsers.length === 0 ? (
          <p className="py-6 text-center font-sans text-xs text-[#B8AFA4]">
            No se encontraron usuarios
          </p>
        ) : (
          filteredUsers.map((user) => {
            const isSelected = selectedUserId === user.id;
            return (
              <button
                key={user.id}
                type="button"
                onClick={() => handleUserSelect(user.id!)}
                className={`w-full rounded-lg px-3 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F6BB20] ${
                  isSelected
                    ? 'bg-[#F6BB20]/15 text-[#F6BB20]'
                    : 'bg-[#0F0E0D] text-[#E5DFD7] hover:bg-[#151412] hover:text-white'
                }`}
              >
                <div className="truncate font-sans text-sm font-medium">
                  {user.userName}
                </div>
                <div className="truncate font-sans text-xs text-[#B8AFA4]">
                  {user.realName}
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
};

export default UserListPanel;
