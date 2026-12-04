// src/features/CircuitAdmin/pages/CircuitAdmin.tsx

import { lazy, Suspense } from 'react';
import { Circuit } from '../../../types/entities';
import { useEntityCRUD } from '../../../hooks/useEntityCRUD.ts';

import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Divider from '@mui/material/Divider';
import { StatusChip } from '../../../components/ui/StatusChip';
import MuiTable from '@mui/material/Table';
import MuiTableBody from '@mui/material/TableBody';
import MuiTableCell from '@mui/material/TableCell';
import MuiTableContainer from '@mui/material/TableContainer';
import MuiTableHead from '@mui/material/TableHead';
import MuiTableRow from '@mui/material/TableRow';
import { useScrollToElement } from '../../../hooks/useScrollToElement.ts';
import { CircuitRow } from '../components/CircuitRow.tsx';
import Spinner from '../../../components/Spinner.tsx';

const EntityForm = lazy(() => import('../../../components/forms/EntityForm'));

export default function CircuitAdmin() {
  const {
    list,
    loading,
    editing,
    isCreating,
    handleNew: handleNewCircuit,
    handleEdit: handleEditCircuit,
    handleCancel,
    handleSave,
  } = useEntityCRUD(Circuit);

  const formContainerRef = useScrollToElement<HTMLDivElement>(editing);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <Spinner>Cargando circuitos...</Spinner>
      </div>
    );
  }

  return (
    <Card variant="glass" className="p-6 text-gray-200">
      <div
        className="
        flex flex-col sm:flex-row    
        justify-between 
        items-start sm:items-center  
        mb-6                         
        gap-4 sm:gap-0               
      "
      >
        <div className="flex items-center gap-4">
          <h2 className="text-xl font-semibold">Circuito</h2>
          <StatusChip statusVariant="neutral" label={`Total: ${list.length}`} />
        </div>
        <Button
          variant="contained"
          onClick={handleNewCircuit}
          className="w-full sm:w-auto"
        >
          + Nuevo Circuito
        </Button>
      </div>

      <div ref={formContainerRef}>
        {(isCreating || editing) && (
          <div className="mb-6">
            <div className="bg-gray-900/50 rounded-lg p-4 border border-gray-700">
              <h3 className="text-lg font-semibold mb-4 text-orange-400">
                {isCreating
                  ? 'Crear Nuevo Circuito'
                  : `Editar Circuito: ${editing?.denomination}`}
              </h3>
              <Suspense
                fallback={
                  <div className="text-center p-4">Cargando formulario...</div>
                }
              >
                <EntityForm
                  key={editing?.id ?? 'new'}
                  kind="circuit"
                  initial={editing!}
                  onSave={handleSave}
                  onCancel={handleCancel}
                />
              </Suspense>
            </div>
            <Divider className="my-6" />
          </div>
        )}
      </div>

      {list.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          No hay circuitos para mostrar
        </div>
      ) : (
        <MuiTableContainer>
          <MuiTable>
            <MuiTableHead>
              <MuiTableRow>
                <MuiTableCell>Denominación</MuiTableCell>
                <MuiTableCell>Abreviatura</MuiTableCell>
                <MuiTableCell>Descripción</MuiTableCell>
                <MuiTableCell align="right">Acciones</MuiTableCell>
              </MuiTableRow>
            </MuiTableHead>

            <MuiTableBody>
              {list.map((circuit) => (
                <CircuitRow
                  key={circuit.id}
                  circuit={circuit}
                  editing={editing}
                  isCreating={isCreating}
                  handleEditCircuit={handleEditCircuit}
                  handleCancel={handleCancel}
                />
              ))}
            </MuiTableBody>
          </MuiTable>
        </MuiTableContainer>
      )}
    </Card>
  );
}
