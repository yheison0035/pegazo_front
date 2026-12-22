// Pantalla de bienvenida post-alta (Fase 4). Verifica el resumen "tu CRM quedó
// así" (cuando la empresa viene del asistente de alta, i.e. trae enabledModules)
// y el mensaje de siguientes pasos que monta el equipo.
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import WelcomeWizard from '@/components/dashboard/home/WelcomeWizard';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));

afterEach(cleanup);

const steps = [
  { label: 'Crea tu punto de venta', href: '/dashboard/locals/new', done: false },
];

describe('WelcomeWizard (bienvenida post-alta)', () => {
  it('muestra el resumen a medida y la tienda online pedida cuando viene del asistente', () => {
    render(
      <WelcomeWizard
        open
        steps={steps}
        companyName="Barbería Demo"
        company={{
          enabledModules: ['sales', 'inventory', 'customers'],
          onboarding: { wantsWebsite: true },
        }}
        onClose={() => {}}
      />,
    );
    expect(screen.getByText(/Tu CRM quedó armado con 3 funciones/i)).toBeTruthy();
    // Módulos mostrados con su etiqueta amable.
    expect(screen.getByText('Realizar factura (POS)')).toBeTruthy();
    expect(screen.getByText('Inventario')).toBeTruthy();
    expect(screen.getByText('Clientes')).toBeTruthy();
    // Como pidió tienda online, el mensaje del equipo lo refleja.
    expect(screen.getByText(/Tu tienda online \(la que pediste/i)).toBeTruthy();
  });

  it('sin enabledModules no muestra el resumen a medida ni ofrece tienda online a quien no la tiene', () => {
    render(
      <WelcomeWizard
        open
        steps={steps}
        companyName="Negocio X"
        company={{ enabledModules: [], onboarding: null }}
        onClose={() => {}}
      />,
    );
    expect(screen.queryByText(/Tu CRM quedó armado con/i)).toBeNull();
    // No pidió web ni la tiene montada: no se menciona la tienda online (punto 8).
    expect(screen.queryByText(/tienda online/i)).toBeNull();
  });

  it('a quien ya tiene la tienda montada (websiteEnabled + domain) sí se la menciona', () => {
    render(
      <WelcomeWizard
        open
        steps={steps}
        companyName="Negocio X"
        company={{
          enabledModules: [],
          onboarding: null,
          websiteEnabled: true,
          domain: 'mitienda.com',
        }}
        onClose={() => {}}
      />,
    );
    expect(screen.getByText(/Tu tienda online/i)).toBeTruthy();
  });

  it('con profileHref muestra el aviso de cambiar la contraseña', () => {
    render(
      <WelcomeWizard
        open
        steps={steps}
        companyName="Negocio X"
        company={{ enabledModules: [] }}
        profileHref="/dashboard/users/edit/7"
        onClose={() => {}}
      />,
    );
    expect(screen.getByText(/Cambia tu contraseña/i)).toBeTruthy();
    expect(screen.getByRole('button', { name: /Cambiar mi contraseña/i })).toBeTruthy();
  });

  it('sin profileHref NO muestra el aviso de contraseña', () => {
    render(
      <WelcomeWizard
        open
        steps={steps}
        companyName="Negocio X"
        company={{ enabledModules: [] }}
        onClose={() => {}}
      />,
    );
    expect(screen.queryByText(/Cambia tu contraseña/i)).toBeNull();
  });

  it('no renderiza nada si open=false', () => {
    const { container } = render(
      <WelcomeWizard open={false} steps={steps} company={{}} onClose={() => {}} />,
    );
    expect(container.firstChild).toBeNull();
  });
});
