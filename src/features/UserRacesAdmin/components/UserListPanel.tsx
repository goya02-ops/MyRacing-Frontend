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
    <div className="flex-none md:w-72 md:border-r md:border-white/[0.08] md:pr-6">
      <h3 className="mb-3 font-poppins text-sm font-semibold uppercase tracking-wider text-[#DAD2C8]/70">
        Usuarios
      </h3>

      <div className="relative mb-4">
        <RiSearchLine
          size={16}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#DAD2C8]/45"
        />
        <input
          type="text"
          placeholder="Buscar por usuario o nombre..."
          className="w-full rounded-lg border border-white/10 bg-[#060606] py-2 pl-9 pr-8 font-poppins text-sm text-white placeholder-[#DAD2C8]/40 transition-colors focus:border-[#F6BB20] focus:outline-none"
          value={userSearchTerm}
          onChange={(e) => setUserSearchTerm(e.target.value)}
        />

        {userSearchTerm && (
          <button
            type="button"
            onClick={() => setUserSearchTerm('')}
            className="absolute right-0 top-0 flex h-full w-8 items-center justify-center text-[#DAD2C8]/50 transition-colors hover:text-white"
            aria-label="Limpiar búsqueda de usuario"
          >
            <RiCloseLine size={16} />
          </button>
        )}
      </div>

      <div className="max-h-[55vh] space-y-1.5 overflow-y-auto pr-1">
        {filteredUsers.length === 0 ? (
          <p className="py-6 text-center font-poppins text-xs text-[#DAD2C8]/50">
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
                className={`w-full rounded-lg border-l-2 px-3 py-2.5 text-left transition-colors ${
                  isSelected
                    ? 'border-[#F6BB20] bg-[#F6BB20]/10 text-[#F6BB20]'
                    : 'border-transparent bg-[#060606] text-[#DAD2C8]/85 hover:bg-white/[0.04] hover:text-white'
                }`}
              >
                <div className="truncate font-poppins text-sm font-medium">
                  {user.userName}
                </div>
                <div className="truncate font-poppins text-xs text-[#DAD2C8]/55">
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
