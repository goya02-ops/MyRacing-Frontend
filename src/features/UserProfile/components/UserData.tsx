import React from 'react';
import { User } from '../../../types/entities.ts';
import Button from '@mui/material/Button';
import { AppTextField } from '../../../components/ui/AppTextField.tsx';

interface UserDataFormProps {
  readonly user: User;
  readonly formData: User;
  readonly isEditing: boolean;
  readonly saving: boolean;
  readonly handleChange: (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => void;
  readonly handleSave: () => Promise<{ success: boolean; error?: string }>;
  readonly handleCancel: () => void;
  readonly handleStartEdit: () => void;
}

const PROFILE_INPUT_SX = {
  '& .MuiOutlinedInput-input': {
    fontFamily: 'Poppins, sans-serif',
    WebkitTextFillColor: '#FFFFFF',
  },
};

export const UserDataForm: React.FC<UserDataFormProps> = ({
  user,
  formData,
  isEditing,
  saving,
  handleChange,
  handleSave,
  handleCancel,
  handleStartEdit,
}) => {
  const planBadgeClass =
    user.type === 'premium'
      ? 'border-[#F6BB20]/50 bg-[#F6BB20]/15 text-[#F6BB20]'
      : 'border-white/20 bg-white/10 text-[#DAD2C8]';

  return (
    <section className="rounded-2xl border border-white/15 bg-[#080A0F]/85 backdrop-blur-md p-6 sm:p-7 shadow-2xl">
      <div className="flex items-start justify-between gap-3 mb-5">
        <h1 className="font-heading text-3xl sm:text-4xl font-bold uppercase tracking-tight text-white leading-none">
          Datos Personales
        </h1>
        <span
          className={`shrink-0 rounded-full border px-2.5 py-0.5 font-poppins text-[11px] font-semibold uppercase tracking-wider ${planBadgeClass}`}
        >
          {user.type}
        </span>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void handleSave();
        }}
        className="space-y-4"
      >
        <div>
          <label
            htmlFor="profile-username"
            className="block font-poppins text-xs font-medium text-[#DAD2C8] mb-1.5"
          >
            Usuario (Login)
          </label>
          <AppTextField
            id="profile-username"
            type="text"
            value={user.userName}
            disabled
            sx={PROFILE_INPUT_SX}
          />
        </div>

        <div>
          <label
            htmlFor="profile-realname"
            className="block font-poppins text-xs font-medium text-[#DAD2C8] mb-1.5"
          >
            Nombre Completo *
          </label>
          <AppTextField
            id="profile-realname"
            type="text"
            name="realName"
            value={isEditing ? formData.realName : user.realName}
            onChange={(e) =>
              handleChange(e as React.ChangeEvent<HTMLInputElement>)
            }
            disabled={!isEditing || saving}
            required
            sx={PROFILE_INPUT_SX}
          />
        </div>

        <div>
          <label
            htmlFor="profile-email"
            className="block font-poppins text-xs font-medium text-[#DAD2C8] mb-1.5"
          >
            Email *
          </label>
          <AppTextField
            id="profile-email"
            type="email"
            name="email"
            value={isEditing ? formData.email : user.email}
            onChange={(e) =>
              handleChange(e as React.ChangeEvent<HTMLInputElement>)
            }
            disabled={!isEditing || saving}
            required
            sx={PROFILE_INPUT_SX}
          />
        </div>

        <div className="pt-4 border-t border-white/15 flex items-center justify-end gap-2">
          {!isEditing ? (
            <Button
              type="button"
              variant="contained"
              onClick={handleStartEdit}
              sx={{
                backgroundColor: '#DAD2C8',
                color: '#000000',
                fontFamily: 'Poppins, sans-serif',
                '&:hover': { backgroundColor: '#FFFFFF' },
              }}
            >
              Editar Perfil
            </Button>
          ) : (
            <>
              <Button
                type="button"
                onClick={handleCancel}
                disabled={saving}
                variant="text"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                variant="contained"
                disabled={saving}
                sx={{
                  backgroundColor: '#DAD2C8',
                  color: '#000000',
                  fontFamily: 'Poppins, sans-serif',
                  '&:hover': { backgroundColor: '#FFFFFF' },
                }}
              >
                {saving ? 'Guardando...' : 'Guardar Cambios'}
              </Button>
            </>
          )}
        </div>
      </form>
    </section>
  );
};
