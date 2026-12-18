import { Suspense } from 'react';
import ConfirmAppointmentClient from '@/components/cita/ConfirmAppointmentClient';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Confirmar cita',
  description: 'Confirma tu asistencia a la cita.',
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center text-sm text-gray-500">
          Cargando tu cita…
        </div>
      }
    >
      <ConfirmAppointmentClient />
    </Suspense>
  );
}
