import { openPlanUpgrade } from '@/lib/planUpgrade';
import { openSupportChat, ACTIVATION_PREFILL } from '@/lib/support';
import { emitToast, suppressNextErrorToast } from '@/lib/toastBus';

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3002'
).replace(/\/$/, '');

async function apiFetch(path, opts = {}) {
  const full = path.startsWith('/')
    ? `${API_URL}${path}`
    : `${API_URL}/${path}`;

  const headers = { ...(opts.headers || {}) };

  // Por defecto auth es true
  const auth = opts.auth !== false;

  if (auth && typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) headers['Authorization'] = `Bearer ${token}`;
  }

  // No poner Content-Type cuando el body es FormData
  if (!(opts.body instanceof FormData)) {
    headers['Content-Type'] = headers['Content-Type'] ?? 'application/json';
  }

  // La API nunca se sirve de la caché del navegador: el panel siempre pide datos
  // frescos. Evita que respuestas GET viejas (p. ej. la próxima fecha de pago, o
  // funciones con datos obsoletos) se muestren desde caché mientras en incógnito
  // —sin caché— se ve bien. Se puede sobrescribir con opts.cache si hiciera falta.
  const res = await fetch(full, { cache: 'no-store', ...opts, headers });

  if (opts.responseType === 'blob') {
    if (!res.ok) {
      throw new Error(`Error ${res.status} al descargar archivo`);
    }
    return await res.blob();
  }

  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  // Manejo centralizado de errores
  if (!res.ok) {
    let message = '';

    switch (res.status) {
      case 400:
        message = data?.message || 'Solicitud inválida';
        break;
      case 401:
        message = data?.message || 'Credenciales incorrectas o sesión expirada';
        if (typeof window !== 'undefined') {
          localStorage.removeItem('token');
          // Si la empresa fue suspendida (impago) en medio de la sesión, el
          // backend corta el acceso en cada petición. Llevamos al usuario al
          // login con el motivo, en vez de dejarlo con un error suelto.
          if (/suspend/i.test(message) && !location.pathname.startsWith('/login')) {
            try {
              localStorage.setItem('pegazo_login_notice', message);
            } catch {
              /* almacenamiento no disponible */
            }
            location.href = '/login';
          }
        }
        break;
      case 403:
        message = data?.message || 'No tienes permisos para esta acción';
        // Error de plan (límite o función): abre el modal "Mejora tu plan".
        if (data?.requiredPlan) {
          openPlanUpgrade({
            requiredPlan: data.requiredPlan,
            reason: data.error === 'PLAN_LIMIT' ? 'limit' : 'feature',
            message: data.message,
          });
        }
        break;
      case 402:
        // El backend bloqueó una ESCRITURA por facturación. Dos motivos:
        //   - REGISTRATION_PENDING: negocio auto-registrado que aún no paga su
        //     primera activación. Ve TODO el CRM (armado a su medida) pero no
        //     puede registrar nada. NUNCA mostramos un error: enseñamos un aviso
        //     INFORMATIVO ("activa tu negocio") y abrimos el chat de SOPORTE
        //     INTERNO prellenado pidiendo los datos para pagar.
        //   - SUBSCRIPTION_OVERDUE: empresa gestionada cuyo pago venció; el
        //     PaymentWall ya cubre el CRM. Mostramos un aviso (no un error).
        // En ambos casos suprimimos el toast rojo de "Error" que el catch de la
        // pantalla dispararía encima (la escritura igual se corta: seguimos
        // lanzando el error para que la pantalla no crea que guardó).
        message =
          data?.message ||
          'Tu suscripción venció. Realiza el pago para reactivar tu cuenta.';
        if (typeof window !== 'undefined') {
          if (data?.error === 'REGISTRATION_PENDING') {
            emitToast({
              type: 'info',
              title: 'Activa tu negocio',
              message:
                'Para hacer cambios primero debes activar tu negocio. ' +
                'Te abrimos el chat para ayudarte con la activación.',
            });
            openSupportChat(ACTIVATION_PREFILL);
          } else if (data?.error === 'SUBSCRIPTION_OVERDUE') {
            emitToast({ type: 'warning', title: 'Suscripción vencida', message });
          }
          suppressNextErrorToast();
        }
        break;
      case 404:
        message = data?.message || 'Recurso no encontrado';
        break;
      case 500:
        message = 'Error en el servidor, intenta más tarde';
        break;
      default:
        message = data?.message || `Error ${res.status}`;
    }

    throw new Error(message);
  }

  return data;
}

export default apiFetch;
