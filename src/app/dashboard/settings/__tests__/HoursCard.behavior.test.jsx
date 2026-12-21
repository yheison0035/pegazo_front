import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';

// El negocio maneja horarios distintos de lunes a domingo (y puede cerrar un
// día). De este horario dependen las citas: lo que se guarda aquí alimenta la
// disponibilidad. Por eso se prueba que se inicializa, se edita por día y se
// envía como weekHours (clave 0=Dom..6=Sáb).
const companyMock = vi.hoisted(() => ({
  updateCompanyHours: vi.fn(async () => ({ success: true })),
}));
vi.mock('@/lib/api/routes/company', () => companyMock);

import { HoursCard } from '../page';

describe('HoursCard · horario por día', () => {
  beforeEach(() => {
    companyMock.updateCompanyHours.mockClear();
  });

  it('muestra los 7 días de la semana', () => {
    render(<HoursCard initial={{ openHour: 9, closeHour: 20 }} />);
    for (const d of ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']) {
      expect(screen.getByText(d)).toBeInTheDocument();
    }
  });

  it('inicializa cada día desde weekHours si existe', () => {
    render(
      <HoursCard
        initial={{
          openHour: 9,
          closeHour: 20,
          weekHours: { 1: { open: 10, close: 14, closed: false } },
        }}
      />,
    );
    // Lunes abre a las 10:00 y cierra a las 14:00.
    expect(screen.getByLabelText('Lunes abre')).toHaveValue('10');
    expect(screen.getByLabelText('Lunes cierra')).toHaveValue('14');
  });

  it('al apagar el día (Cerrado) se ocultan las horas de ese día', () => {
    render(<HoursCard initial={{ openHour: 9, closeHour: 20 }} />);
    const row = screen.getByText('Domingo').closest('div');
    const toggle = row.querySelector('button[role="switch"]');
    fireEvent.click(toggle);
    expect(screen.queryByLabelText('Domingo abre')).not.toBeInTheDocument();
  });

  it('guarda enviando weekHours con el día cerrado', async () => {
    render(<HoursCard initial={{ openHour: 9, closeHour: 20 }} />);
    // Cerrar el domingo (clave 0) con su interruptor.
    const row = screen.getByText('Domingo').closest('div');
    fireEvent.click(row.querySelector('button[role="switch"]'));
    // Cambiar la apertura del lunes (clave 1) a las 11:00.
    fireEvent.change(screen.getByLabelText('Lunes abre'), { target: { value: '11' } });

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));
    });

    await waitFor(() => expect(companyMock.updateCompanyHours).toHaveBeenCalledTimes(1));
    const payload = companyMock.updateCompanyHours.mock.calls[0][0];
    expect(payload.weekHours[0].closed).toBe(true); // domingo cerrado
    expect(payload.weekHours[1].open).toBe(11); // lunes abre a las 11
  });

  it('al agregar un día especial persiste de inmediato (no espera a Guardar)', async () => {
    render(
      <HoursCard
        initial={{
          openHour: 9,
          closeHour: 20,
          dateOverrides: { '2026-12-25': { open: 9, close: 20, closed: true } },
        }}
      />,
    );
    // La excepción inicial se muestra como "Cerrado".
    expect(screen.getByText('Cerrado')).toBeInTheDocument();

    // Agregar una nueva excepción abierta 8:00-12:00 para el 24/12.
    const dateInput = document.querySelector('input[type="date"]');
    fireEvent.change(dateInput, { target: { value: '2026-12-24' } });
    fireEvent.change(screen.getByLabelText('Excepción abre'), { target: { value: '8' } });
    fireEvent.change(screen.getByLabelText('Excepción cierra'), { target: { value: '12' } });

    // El solo hecho de pulsar "Agregar" ya guarda en el servidor.
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Agregar' }));
    });

    await waitFor(() => expect(companyMock.updateCompanyHours).toHaveBeenCalledTimes(1));
    const payload = companyMock.updateCompanyHours.mock.calls[0][0];
    expect(payload.dateOverrides['2026-12-25'].closed).toBe(true);
    expect(payload.dateOverrides['2026-12-24']).toEqual({ open: 8, close: 12, closed: false });
    // CLAVE: agregar un día especial NO debe enviar el horario semanal, para no
    // "congelar" una sede que hereda el horario general.
    expect(payload.weekHours).toBeUndefined();
  });

  it('al eliminar un día especial persiste de inmediato sin esa fecha', async () => {
    render(
      <HoursCard
        initial={{
          openHour: 9,
          closeHour: 20,
          dateOverrides: { '2026-12-25': { open: 9, close: 20, closed: true } },
        }}
      />,
    );

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Quitar/ }));
    });

    await waitFor(() => expect(companyMock.updateCompanyHours).toHaveBeenCalledTimes(1));
    const payload = companyMock.updateCompanyHours.mock.calls[0][0];
    expect(payload.dateOverrides['2026-12-25']).toBeUndefined();
    expect(payload.weekHours).toBeUndefined();
    expect(screen.getByText('No hay días especiales configurados.')).toBeInTheDocument();
  });

  it('en General avisa que el horario aplica a todas las sedes', () => {
    render(<HoursCard initial={{ openHour: 9, closeHour: 20 }} />);
    expect(
      screen.getByText(/aplica a todas las sedes/i),
    ).toBeInTheDocument();
  });

  it('al Guardar el horario semanal envía weekHours (crea/actualiza el de la sede)', async () => {
    render(<HoursCard initial={{ openHour: 9, closeHour: 20 }} />);
    fireEvent.change(screen.getByLabelText('Lunes abre'), { target: { value: '7' } });
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));
    });
    await waitFor(() => expect(companyMock.updateCompanyHours).toHaveBeenCalledTimes(1));
    const payload = companyMock.updateCompanyHours.mock.calls[0][0];
    expect(payload.weekHours[1].open).toBe(7);
  });
});
