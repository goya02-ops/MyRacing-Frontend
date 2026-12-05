import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import { StatusChip } from '../../../components/ui/StatusChip';

import { useUserAdminData } from '../hooks/useUserAdminData'; 
import Spinner from '../../../components/Spinner';

export default function UserAdmin() {
  const {
    list,
    loading,
    total,
    hasNextPage,
    isFetchingNextPage,
    loadMore,
  } = useUserAdminData();

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <Spinner>Cargando usuarios...</Spinner>
      </div>
    );
  }

  return (
    <Card variant="glass" className="text-gray-200 p-0">
      <div className="flex justify-between items-center p-6">
        <h2 className="text-xl font-semibold">Usuarios Registrados</h2>
        <StatusChip
          statusVariant="neutral"
          label={`Mostrando: ${list.length} · Total: ${total}`}
        />
      </div>
      <div className="px-6">
        {/* Encabezado de la tabla */}
        <div className="hidden md:flex text-sm font-semibold text-gray-400 border-b border-gray-700/50 pb-2">
          <div className="w-1/4">Nombre de Usuario</div>
          <div className="w-1/4">Nombre Real</div>
          <div className="w-1/4">Email</div>
          <div className="w-1/6">Tipo</div>
          <div className="w-1/6">Acciones</div>
        </div>

        <div className="divide-y divide-gray-700/50">
          {list.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              No hay usuarios para mostrar
            </div>
          ) : (
            list.map((user) => (
              <div
                key={user.id}
                className="flex flex-col md:flex-row items-start md:items-center py-4"
              >
                <div className="w-full md:w-1/4 mb-2 md:mb-0">
                  <span className="font-semibold md:hidden">Usuario: </span>
                  {user.userName}
                </div>
                <div className="w-full md:w-1/4 mb-2 md:mb-0">
                  <span className="font-semibold md:hidden">Nombre: </span>
                  {user.realName}
                </div>
                <div className="w-full md:w-1/4 mb-2 md:mb-0 truncate">
                  <span className="font-semibold md:hidden">Email: </span>
                  {user.email}
                </div>
                <div className="w-full md:w-1/6 mb-2 md:mb-0">
                  <StatusChip
                    statusVariant={
                      user.type === 'premium' ? 'default' : 'neutral'
                    }
                    label={user.type.toUpperCase()}
                  />
                </div>
                <div className="w-full md:w-1/6">
                  {/* Botón de acción (Mantenemos la funcionalidad futura) */}
                  <Button variant="outlined" disabled>
                    Funcionalidad futura
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {hasNextPage && (
        <div className="flex justify-center p-6">
          <Button
            variant="outlined"
            onClick={loadMore}
            disabled={isFetchingNextPage}
          >
            {isFetchingNextPage ? 'Cargando...' : 'Cargar más'}
          </Button>
        </div>
      )}
    </Card>
  );
}
