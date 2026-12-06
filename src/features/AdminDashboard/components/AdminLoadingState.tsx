import Spinner from '../../../components/Spinner';

interface AdminLoadingStateProps {
  readonly message?: string;
}

export function AdminLoadingState({
  message = 'Cargando...',
}: Readonly<AdminLoadingStateProps>) {
  return (
    <div className="flex items-center justify-center py-16">
      <Spinner>{message}</Spinner>
    </div>
  );
}
