import { useEffect } from 'react';
import profileHeroImage from '../../../assets/lui.jpg';
import { useUserProfile, type SaveResult } from '../hooks/useUserProfile.ts';
import { UserDataForm } from '../components/UserData.tsx';
import { UserRaceHistory } from '../components/UserRaceHistory.tsx';
import Spinner from '../../../components/Spinner.tsx';
import { toast } from '../../../components/tremor/TremorComponents.tsx';

export default function UserProfile() {
  const {
    user,
    results,
    formData,
    loading,
    isEditing,
    saving,
    stats,
    handleStartEdit,
    handleChange,
    handleSave,
    handleCancel,
  } = useUserProfile();

  const profileUnavailable = !loading && (!user || !formData);

  // El aviso se emite como efecto, no durante el render: así un re-render no
  // dispara el toast repetidas veces (spam).
  useEffect(() => {
    if (!profileUnavailable) return;
    toast({
      title: 'Error de Carga',
      description: 'No se pudo cargar el perfil de usuario.',
      variant: 'error',
    });
  }, [profileUnavailable]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen font-poppins text-[#DAD2C8]">
        <Spinner>Cargando usuario</Spinner>
      </div>
    );
  }

  if (!user || !formData) {
    return (
      <div className="flex items-center justify-center min-h-screen font-poppins text-red-400">
        <p className="text-lg">No se pudo cargar el perfil de usuario.</p>
      </div>
    );
  }

  const onSave = async (): Promise<SaveResult> => {
    const result = await handleSave();

    if (!result.success) {
      if (result.error === 'validation') {
        toast({
          title: 'Campos Requeridos',
          description: 'Nombre completo y email son obligatorios.',
          variant: 'warning',
        });
      } else {
        toast({
          title: 'Error al Guardar',
          description: result.error,
          variant: 'error',
        });
      }
      return result;
    }

    toast({
      title: 'Éxito',
      description: 'Perfil actualizado correctamente.',
      variant: 'success',
    });

    return result;
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden flex items-center bg-[#08090C]">
      <img
        src={profileHeroImage}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/10 to-black/65"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/55"
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 pt-24 pb-28 sm:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
          <div className="lg:col-span-4">
            <UserDataForm
              user={user}
              formData={formData}
              isEditing={isEditing}
              saving={saving}
              handleChange={handleChange}
              handleSave={onSave}
              handleCancel={handleCancel}
              handleStartEdit={handleStartEdit}
            />
          </div>

          {/* Espacio central libre para el protagonista de la foto de fondo */}
          <div aria-hidden="true" className="hidden lg:block lg:col-span-4" />

          <div className="lg:col-span-4">
            <UserRaceHistory results={results} stats={stats} />
          </div>
        </div>
      </div>
    </div>
  );
}
