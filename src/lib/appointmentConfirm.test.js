import { describe, it, expect } from 'vitest';
import {
  buildConfirmMessage,
  buildConfirmUrl,
  buildReminderMessage,
  buildReminderUrl,
  normalizePhone,
} from './appointmentConfirm';

// El mensaje de confirmacion debe ir a nombre del LOCAL de la cita (no del negocio
// principal), para negocios con varias sedes. Si la cita no tiene local, cae al
// nombre de la empresa.

const baseAppt = {
  id: 10,
  date: '2026-12-20T00:00:00.000Z',
  startTime: '9:00 a. m.',
  customer: { name: 'ana perez', phone: '3001234567' },
  service: { name: 'Corte' },
};

describe('buildConfirmMessage · nombre del local', () => {
  it('usa el nombre del LOCAL como negocio cuando la cita tiene local', () => {
    const msg = buildConfirmMessage(
      { ...baseAppt, local: { name: 'Sede Norte' } },
      'Negocio Principal',
      'Carlos',
    );
    // El negocio del mensaje es el local, no la empresa.
    expect(msg).toContain('tu cita en Sede Norte');
    expect(msg).toContain('Soy Carlos de Sede Norte.');
    expect(msg).not.toContain('Negocio Principal');
    // Ya no hay linea "Sede:" duplicada (el local encabeza el mensaje).
    expect(msg).not.toContain('Sede:');
  });

  it('cae al nombre de la empresa cuando la cita NO tiene local', () => {
    const msg = buildConfirmMessage(baseAppt, 'Negocio Principal', 'Carlos');
    expect(msg).toContain('tu cita en Negocio Principal');
  });

  it('incluye servicio y fecha, y arma el enlace wa.me con el telefono normalizado', () => {
    const appt = { ...baseAppt, local: { name: 'Sede Norte' } };
    const msg = buildConfirmMessage(appt, 'Negocio Principal');
    expect(msg).toContain('Servicio: Corte');
    const url = buildConfirmUrl(appt, 'Negocio Principal');
    expect(url.startsWith('https://wa.me/573001234567?text=')).toBe(true);
  });
});

describe('buildReminderMessage · recordatorio sin configurar Meta', () => {
  it('arma el recordatorio a nombre del local, con servicio y fecha, y el enlace wa.me', () => {
    const appt = { ...baseAppt, local: { name: 'Sede Norte' } };
    const msg = buildReminderMessage(appt, 'Negocio Principal', 'Carlos');
    expect(msg).toContain('Te recordamos tu cita en Sede Norte');
    expect(msg).toContain('Servicio: Corte');
    expect(msg).toContain('¡Te esperamos!');
    expect(msg).not.toContain('Negocio Principal');
    const url = buildReminderUrl(appt, 'Negocio Principal', 'Carlos');
    expect(url.startsWith('https://wa.me/573001234567?text=')).toBe(true);
  });
});

describe('normalizePhone', () => {
  it('antepone 57 a un movil colombiano de 10 digitos', () => {
    expect(normalizePhone('3001234567')).toBe('573001234567');
    expect(normalizePhone('+57 300 123 4567')).toBe('573001234567');
  });
});
