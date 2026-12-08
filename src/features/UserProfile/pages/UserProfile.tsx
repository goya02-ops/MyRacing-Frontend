import { useEffect, useState, type CSSProperties } from 'react';
import profileHeroImage from '../../../assets/lui.jpg';
import { useUserProfile, type SaveResult } from '../hooks/useUserProfile.ts';
import { UserDataForm } from '../components/UserData.tsx';
import { UserRaceHistory } from '../components/UserRaceHistory.tsx';
import Spinner from '../../../components/Spinner.tsx';
import { toast } from '../../../components/ui/useToast.ts';

function getDeckCardClasses(isActive: boolean): string {
  const base =
    'col-start-1 row-start-1 relative motion-reduce:transition-none origin-center transition-[transform,opacity,filter]';
  if (isActive) {
    return `${base} z-20 translate-x-0 translate-y-0 rotate-0 scale-100 opacity-100 blur-0`;
  }
  return `${base} z-10 pointer-events-none invisible opacity-0 scale-95 lg:visible lg:pointer-events-auto lg:opacity-45 lg:blur-[0.5px] lg:hover:opacity-70 lg:hover:blur-0 lg:translate-x-10 lg:-translate-y-5 lg:rotate-[6deg] lg:scale-[0.93] lg:hover:translate-x-12`;
}

function getDeckTransitionStyle(isActive: boolean): CSSProperties {
  return isActive
    ? {
        transitionProperty: 'transform, opacity, filter',
        transitionDuration: '480ms, 320ms, 320ms',
        transitionTimingFunction:
          'cubic-bezier(0.22, 1, 0.36, 1), ease-out, ease-out',
      }
    : {
        transitionProperty: 'transform, opacity, filter',
        transitionDuration: '480ms, 150ms, 150ms',
        transitionTimingFunction:
          'cubic-bezier(0.22, 1, 0.36, 1), ease-out, ease-out',
      };
}

export default function UserProfile() {
  const [activeCard, setActiveCard] = useState<'data' | 'history'>('data');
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
      <div className="min-h-screen w-full flex items-center justify-center bg-[#050505] font-sans text-[#DAD2C8] px-4">
        <Spinner>Cargando usuario</Spinner>
      </div>
    );
  }

  if (!user || !formData) {
    return (
      <div className="flex items-center justify-center min-h-screen w-full bg-[#050505] font-poppins text-red-400">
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

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-10 pt-24 pb-10 sm:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
          {/* Espacio izquierdo libre para el protagonista de la foto de fondo */}
          <div aria-hidden="true" className="hidden lg:block lg:col-span-6" />

          <div className="lg:col-span-6 flex flex-col items-center lg:items-end">
            <div className="w-full max-w-[27rem]">
              <div
                role="tablist"
                aria-label="Secciones de mi perfil"
                className="mb-5 inline-flex rounded-full border border-white/15 bg-black/55 backdrop-blur-md p-1 font-poppins text-xs"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeCard === 'data'}
                  onClick={() => setActiveCard('data')}
                  className={`rounded-full px-4 py-1.5 font-medium transition-colors ${
                    activeCard === 'data'
                      ? 'bg-[#DAD2C8] text-black font-semibold'
                      : 'text-[#DAD2C8] hover:text-white'
                  }`}
                >
                  Datos Personales
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeCard === 'history'}
                  onClick={() => setActiveCard('history')}
                  className={`rounded-full px-4 py-1.5 font-medium transition-colors ${
                    activeCard === 'history'
                      ? 'bg-[#DAD2C8] text-black font-semibold'
                      : 'text-[#DAD2C8] hover:text-white'
                  }`}
                >
                  Historial de Carreras
                </button>
              </div>

              <div className="grid grid-cols-1 items-center lg:pr-6">
                <div
                  className={getDeckCardClasses(activeCard === 'data')}
                  style={getDeckTransitionStyle(activeCard === 'data')}
                >
                  <div
                    inert={activeCard !== 'data'}
                    aria-hidden={activeCard !== 'data'}
                  >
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
                  {activeCard !== 'data' && (
                    <button
                      type="button"
                      onClick={() => setActiveCard('data')}
                      aria-label="Traer Datos Personales al frente"
                      className="hidden lg:block absolute inset-0 z-30 rounded-2xl cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F6BB20]"
                    />
                  )}
                </div>

                <div
                  className={getDeckCardClasses(activeCard === 'history')}
                  style={getDeckTransitionStyle(activeCard === 'history')}
                >
                  <div
                    inert={activeCard !== 'history'}
                    aria-hidden={activeCard !== 'history'}
                  >
                    <UserRaceHistory results={results} stats={stats} />
                  </div>
                  {activeCard !== 'history' && (
                    <button
                      type="button"
                      onClick={() => setActiveCard('history')}
                      aria-label="Traer Historial de Carreras al frente"
                      className="hidden lg:block absolute inset-0 z-30 rounded-2xl cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F6BB20]"
                    />
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
