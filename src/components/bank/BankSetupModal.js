'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  XMarkIcon,
  ClipboardDocumentIcon,
  CheckIcon,
  CheckCircleIcon,
  ArrowTopRightOnSquareIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowPathIcon,
  EnvelopeIcon,
  ExclamationTriangleIcon,
} from '@heroicons/react/24/outline';

// Formatea un monto en pesos para el mensaje de verificación.
const COP = (n) =>
  new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(Number(n) || 0);

// Último paso: VERIFICACIÓN REAL. Al montarse, fija el instante de arranque y
// consulta en bucle si llegó una consignación real (no la de prueba) con el
// token actual. Mientras no llegue, queda "pendiente de verificar".
function VerifyStep({ verify, onVerified }) {
  const sinceRef = useRef(Date.now());
  const [deposit, setDeposit] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    if (!verify) {
      setChecking(false);
      return;
    }
    let alive = true;
    let timer;
    const tick = async () => {
      try {
        const r = await verify(sinceRef.current);
        if (!alive) return;
        if (r?.verified) {
          setDeposit(r.deposit || {});
          setChecking(false);
          onVerified?.();
          return; // deja de consultar: ya quedó confirmado
        }
      } catch {
        /* reintenta en el próximo tick */
      }
      if (alive) timer = setTimeout(tick, 4000);
    };
    tick();
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [verify, onVerified]);

  if (deposit) {
    return (
      <div className="rounded-xl bg-emerald-50 p-4 text-emerald-800">
        <div className="flex items-center gap-2">
          <CheckCircleIcon className="h-6 w-6 flex-none text-emerald-600" />
          <p className="text-base font-bold">¡Conexión verificada!</p>
        </div>
        <p className="mt-2 text-sm">
          Acaba de entrar una consignación
          {deposit.amount ? (
            <>
              {' '}
              de <b>{COP(deposit.amount)}</b>
              {deposit.senderName ? ` de ${deposit.senderName}` : ''}
            </>
          ) : (
            ''
          )}
          . El ayudante quedó bien conectado: a partir de ahora cada transferencia
          aparecerá aquí y sonará la voz.
        </p>
      </div>
    );
  }

  return (
    <>
      <p>
        Último paso: comprobemos que de verdad está llegando. Haz una{' '}
        <b>transferencia pequeña de prueba</b> a tu llave (puedes devolvértela
        luego).
      </p>
      <div className="mt-3 flex items-center gap-2 rounded-xl border border-gray-200 bg-gray-50/70 p-3 text-sm text-gray-600">
        {checking ? (
          <>
            <ArrowPathIcon className="h-5 w-5 flex-none animate-spin text-orange-500" />
            <span>
              Esperando tu transferencia de prueba… la detectaremos en cuanto
              llegue (puede tardar 1–2 minutos).
            </span>
          </>
        ) : (
          <span>
            No pudimos verificar automáticamente. Puedes cerrar y volver cuando
            hagas la transferencia; el panel mostrará el estado real del canal.
          </span>
        )}
      </div>
      <p className="mt-3 text-[11px] text-gray-400">
        Si prefieres, puedes cerrar ahora: quedará <b>pendiente de verificar</b>{' '}
        hasta que entre la primera consignación.
      </p>
    </>
  );
}

const SCRIPT_URL = 'https://script.google.com/home/projects/create';
const SCRIPT_PROJECTS_URL = 'https://script.google.com/home';

// Validación simple de correo (suficiente para evitar vacíos y errores obvios
// antes de generar el código; el banco confirmará el real al llegar un aviso).
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const isEmail = (v) => EMAIL_RE.test(String(v || '').trim());

// Genera el código de Apps Script con el enlace (webhook) del negocio ya puesto.
function buildScript(webhook) {
  return `const WEBHOOK = '${webhook}';
const ETIQUETA = 'PegazoEnviado';

// CORRE ESTO UNA SOLA VEZ: marca los correos actuales como ya enviados
// (para que NO se repitan avisos viejos).
function marcarTodoComoEnviado() {
  const label = GmailApp.getUserLabelByName(ETIQUETA) || GmailApp.createLabel(ETIQUETA);
  const q = 'newer_than:3d -label:' + ETIQUETA +
    ' (from:bancolombia OR from:notificacionesbancolombia OR from:nequi OR from:daviplata OR subject:recibiste OR subject:pago OR subject:movimientos)';
  const threads = GmailApp.search(q, 0, 100);
  threads.forEach(t => t.addLabel(label));
  Logger.log('Etiquetados sin reenviar: ' + threads.length);
}

// ESTA corre sola cada minuto (el activador la usa).
function revisarBanco() {
  const label = GmailApp.getUserLabelByName(ETIQUETA) || GmailApp.createLabel(ETIQUETA);
  const q = 'newer_than:1d -label:' + ETIQUETA +
    ' (from:bancolombia OR from:notificacionesbancolombia OR from:nequi OR from:daviplata OR subject:recibiste OR subject:pago OR subject:movimientos)';
  const threads = GmailApp.search(q, 0, 30);
  for (const th of threads) {
    for (const msg of th.getMessages()) {
      try {
        UrlFetchApp.fetch(WEBHOOK, {
          method: 'post',
          contentType: 'application/json',
          payload: JSON.stringify({ text: msg.getPlainBody(), sourceId: msg.getId() }),
          muteHttpExceptions: true,
        });
      } catch (e) {}
    }
    th.addLabel(label);
  }
}`;
}

function CopyBtn({ text, label = 'Copiar' }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard?.writeText(text);
        setDone(true);
        setTimeout(() => setDone(false), 1500);
      }}
      className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50"
    >
      {done ? (
        <>
          <CheckIcon className="h-4 w-4 text-emerald-600" /> ¡Copiado!
        </>
      ) : (
        <>
          <ClipboardDocumentIcon className="h-4 w-4" /> {label}
        </>
      )}
    </button>
  );
}

function LinkBtn({ href, children }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700"
    >
      <ArrowTopRightOnSquareIcon className="h-4 w-4" />
      {children}
    </a>
  );
}

// Modal-asistente GUIADO para conectar el correo del banco a Pegazo.
//
// Principio: NO deja avanzar a un paso hasta que el anterior quede confirmado,
// así nunca termina a medias ni mal configurado. Cada paso de acción tiene una
// casilla "Ya lo hice"; el correo se valida antes de poder ver/copiar el código.
//
// mode:
//   'first' -> conectar por PRIMERA VEZ (crear el ayudante desde cero).
//   'reset' -> CAMBIÉ DE LLAVE O DE CUENTA: el enlace ya se regeneró; se apaga
//              el ayudante viejo y se reconfigura entero con el enlace nuevo.
//
// Props:
//   webhook      enlace actual (ya con el token vigente).
//   correo       correo del banco guardado (valor inicial del paso de correo).
//   onSaveEmail  async (email) => void — persiste el correo validado.
//   onClose      cierra el asistente.
export default function BankSetupModal({
  webhook,
  correo,
  onSaveEmail,
  verify,
  onClose,
  mode = 'first',
}) {
  const isReset = mode === 'reset';
  const script = useMemo(() => buildScript(webhook || ''), [webhook]);

  const [emailVal, setEmailVal] = useState(correo || '');
  const [savingEmail, setSavingEmail] = useState(false);
  const [verified, setVerified] = useState(false);
  const markVerified = useCallback(() => setVerified(true), []);
  const inbox = isEmail(emailVal) ? emailVal.trim() : 'tu correo del banco';

  // Construye los pasos del modo actual. Cada paso declara su "candado":
  //   gate: 'email'  -> requiere un correo válido.
  //   gate: 'check'  -> requiere marcar la casilla "Ya lo hice".
  //   gate: 'none'   -> último paso (cierre).
  const steps = useMemo(() => {
    const emailStep = {
      key: 'email',
      title: '¿A qué correo te avisa el banco?',
      gate: 'email',
      body: (
        <>
          <p>
            Escribe el correo donde tu banco te manda el aviso de cada pago
            (Bancolombia, Nequi, Daviplata, etc.). Ahí conectaremos el ayudante.
          </p>
          <p className="mt-2 text-xs text-gray-500">
            Es importante que sea el correcto: el ayudante se crea{' '}
            <b>dentro de ese mismo correo</b>.
          </p>
          <div className="mt-3">
            <div className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2">
              <EnvelopeIcon className="h-5 w-5 flex-none text-gray-400" />
              <input
                type="email"
                value={emailVal}
                onChange={(e) => setEmailVal(e.target.value)}
                placeholder="tucorreo@gmail.com"
                className="w-full text-sm outline-none"
              />
              {isEmail(emailVal) && (
                <CheckIcon className="h-5 w-5 flex-none text-emerald-500" />
              )}
            </div>
            {!isEmail(emailVal) && emailVal.length > 0 && (
              <p className="mt-1 text-xs text-red-500">
                Ese correo no parece válido. Revísalo para poder seguir.
              </p>
            )}
          </div>
        </>
      ),
    };

    const turnOffOld = {
      key: 'apagar-viejo',
      title: 'Apaga el ayudante anterior',
      gate: 'check',
      checkLabel:
        'Ya revisé el ayudante anterior (lo dejé listo para reemplazar o lo borré).',
      body: (
        <>
          <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
            Generaste un <b>enlace nuevo</b>. El ayudante anterior está enviando
            al enlace <b>viejo</b>, así que <b>no está llegando nada</b> hasta que
            lo reemplaces. Vamos a dejarlo bien de una vez.
          </p>
          <p className="mt-3">
            Abre tus proyectos de Apps Script (inicia sesión con{' '}
            <b className="text-gray-800">{inbox}</b>):
          </p>
          <div className="mt-2">
            <LinkBtn href={SCRIPT_PROJECTS_URL}>Abrir mis proyectos</LinkBtn>
          </div>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-gray-600">
            <li>
              Si <b>sigues con el mismo correo</b>: entra al proyecto de antes (por
              ej. <b>“Pegazo Banco”</b>). Lo vas a reutilizar en los próximos pasos
              (le pegarás el código nuevo encima).
            </li>
            <li>
              Si <b>cambiaste de correo/cuenta</b>: entra a la cuenta <b>vieja</b> y{' '}
              <b>borra o desactiva</b> ese proyecto, para que no queden dos
              corriendo. Luego seguiremos en la cuenta nueva.
            </li>
          </ul>
        </>
      ),
    };

    const openEditor = {
      key: 'abrir',
      title: isReset ? 'Abre el editor de Apps Script' : 'Abre Google Apps Script',
      gate: 'check',
      checkLabel: 'Ya tengo abierto el editor con el archivo Código.gs.',
      body: (
        <>
          {!isReset && (
            <p>
              Vamos a crear un pequeño “ayudante” que vigila tu correo y le avisa a
              Pegazo cuando entra una consignación. Es gratis y se hace una sola
              vez.
            </p>
          )}
          <p className={isReset ? '' : 'mt-2'}>
            Abre el editor <b>iniciando sesión con</b>{' '}
            <b className="text-gray-800">{inbox}</b>
            {isReset
              ? ' (el proyecto que vas a reutilizar, o uno nuevo si cambiaste de cuenta):'
              : ' (el mismo donde te llegan los avisos del banco):'}
          </p>
          <div className="mt-3">
            <LinkBtn href={isReset ? SCRIPT_PROJECTS_URL : SCRIPT_URL}>
              {isReset ? 'Abrir mis proyectos' : 'Abrir Google Apps Script'}
            </LinkBtn>
          </div>
          <p className="mt-3 text-xs text-gray-500">
            Debes ver un editor con un archivo llamado <b>Código.gs</b>.
          </p>
        </>
      ),
    };

    const pasteCode = {
      key: 'pegar',
      title: 'Borra lo que haya y pega este código',
      gate: 'check',
      checkLabel: 'Ya borré lo anterior y pegué el código nuevo.',
      body: (
        <>
          <p>
            Dentro de <b>Código.gs</b>, selecciona <b>todo</b> lo que haya y
            bórralo. Luego pega este código (ya trae tu enlace nuevo, no cambies
            nada):
          </p>
          <div className="mt-2 flex items-center justify-between gap-2">
            <span className="text-xs text-gray-500">Código para pegar</span>
            <CopyBtn text={script} label="Copiar código" />
          </div>
          <pre className="mt-1 max-h-52 overflow-auto rounded-lg bg-gray-900 p-3 text-[11px] leading-relaxed text-gray-100">
            {script}
          </pre>
        </>
      ),
    };

    const save = {
      key: 'guardar',
      title: 'Guarda el proyecto',
      gate: 'check',
      checkLabel: 'Ya guardé (ya no dice “cambios sin guardar”).',
      body: (
        <>
          <p>
            Guarda con el ícono del <b>disquete</b> 💾 (o <b>Ctrl + S</b>). Si te
            pide nombre, ponle cualquiera, por ejemplo “Pegazo Banco”.
          </p>
          <p className="mt-2 text-xs text-gray-500">
            Cuando quede guardado, el aviso de “cambios sin guardar” desaparece.
          </p>
        </>
      ),
    };

    const markSent = {
      key: 'marcar',
      title: 'Marca los correos actuales (una vez)',
      gate: 'check',
      checkLabel: 'Ya ejecuté marcarTodoComoEnviado y di los permisos.',
      body: (
        <>
          <p>
            Arriba hay un selector de función (junto al botón <b>▶ Ejecutar</b>).
            Elige <b className="text-gray-800">marcarTodoComoEnviado</b> y dale{' '}
            <b>▶ Ejecutar</b>. Esto evita que se repitan avisos viejos.
          </p>
          <p className="mt-2">
            La <b>primera vez</b> Google te pedirá permiso:
          </p>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-gray-600">
            <li>Elige tu cuenta de Gmail.</li>
            <li>
              Si sale “Google no ha verificado esta aplicación” →{' '}
              <b>Configuración avanzada</b> → <b>Ir al proyecto (no seguro)</b>.
            </li>
            <li>
              Dale <b>Permitir</b>. (Es tu propio correo; por eso el aviso.)
            </li>
          </ol>
        </>
      ),
    };

    const trigger = {
      key: 'activador',
      title: 'Programa que corra solo cada minuto',
      gate: 'check',
      checkLabel: isReset
        ? 'Ya confirmé el activador de revisarBanco (cada minuto).'
        : 'Ya creé el activador de revisarBanco (cada minuto).',
      body: (
        <>
          <p>
            En la barra de la izquierda, clic en el ícono del <b>reloj</b> ⏰
            (Activadores).
          </p>
          {isReset ? (
            <p className="mt-2">
              Si reutilizaste el proyecto de antes, <b>ya tienes</b> un activador de{' '}
              <b>revisarBanco</b>: confírmalo y listo. Si no aparece ninguno (cuenta
              nueva), créalo abajo a la derecha con <b>Añadir activador</b> así:
            </p>
          ) : (
            <p className="mt-2">
              Abajo a la derecha: <b>Añadir activador</b>. Configúralo así y dale
              Guardar:
            </p>
          )}
          <ul className="mt-2 space-y-1 rounded-lg bg-gray-50 p-3 text-sm text-gray-700">
            <li>
              Función: <b>revisarBanco</b>
            </li>
            <li>
              Origen del evento: <b>Basado en tiempo</b>
            </li>
            <li>
              Tipo: <b>Temporizador por minutos</b> → <b>Cada minuto</b>
            </li>
          </ul>
        </>
      ),
    };

    const done = {
      key: 'fin',
      title: 'Comprobemos que de verdad llega',
      gate: 'none',
      verify: true, // el cuerpo lo pinta <VerifyStep/> (verificación real)
    };

    return isReset
      ? [emailStep, turnOffOld, openEditor, pasteCode, save, markSent, trigger, done]
      : [emailStep, openEditor, pasteCode, save, markSent, trigger, done];
  }, [isReset, emailVal, inbox, script]);

  const [step, setStep] = useState(0);
  const [checks, setChecks] = useState({}); // key del paso -> true si se confirmó

  const current = steps[step];
  const last = step === steps.length - 1;

  // ¿Se puede avanzar desde el paso actual? Este es el "candado".
  const canAdvance = (() => {
    if (current.gate === 'email') return isEmail(emailVal);
    if (current.gate === 'check') return !!checks[current.key];
    return true;
  })();

  const next = async () => {
    if (!canAdvance) return;
    // Al salir del paso del correo, lo persistimos (validado).
    if (current.gate === 'email' && onSaveEmail) {
      try {
        setSavingEmail(true);
        await onSaveEmail(emailVal.trim());
      } catch {
        /* no bloquea el avance: el correo solo guía los textos */
      } finally {
        setSavingEmail(false);
      }
    }
    setStep((s) => Math.min(steps.length - 1, s + 1));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-xl">
        {/* Cabecera */}
        <div className="flex items-start justify-between border-b border-gray-100 px-5 py-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-orange-500">
              {isReset ? 'Reconfigurar · ' : ''}Paso {step + 1} de {steps.length}
            </p>
            <h3 className="mt-0.5 text-lg font-bold text-gray-800">
              {current.title}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        {/* Progreso */}
        <div className="flex gap-1 px-5 pt-3">
          {steps.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 flex-1 rounded-full ${
                i <= step ? 'bg-orange-500' : 'bg-gray-200'
              }`}
            />
          ))}
        </div>

        {/* Cuerpo */}
        <div className="flex-1 overflow-auto px-5 py-4 text-sm text-gray-700">
          {current.verify ? (
            <VerifyStep verify={verify} onVerified={markVerified} />
          ) : (
            current.body
          )}

          {/* Candado del paso: casilla "Ya lo hice" (pasos de acción). */}
          {current.gate === 'check' && (
            <label className="mt-4 flex cursor-pointer items-start gap-2 rounded-xl border border-gray-200 bg-gray-50/70 p-3">
              <input
                type="checkbox"
                checked={!!checks[current.key]}
                onChange={(e) =>
                  setChecks((c) => ({ ...c, [current.key]: e.target.checked }))
                }
                className="mt-0.5 h-4 w-4 flex-none rounded border-gray-300 text-orange-500 focus:ring-orange-400"
              />
              <span className="text-sm font-medium text-gray-700">
                {current.checkLabel}
              </span>
            </label>
          )}
        </div>

        {/* Pie */}
        <div className="flex items-center justify-between border-t border-gray-100 px-5 py-3">
          <button
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}
            className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 disabled:opacity-40"
          >
            <ArrowLeftIcon className="h-4 w-4" /> Anterior
          </button>
          {last ? (
            <button
              onClick={onClose}
              className={`inline-flex items-center gap-1 rounded-lg px-4 py-2 text-sm font-semibold text-white ${
                verified
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-gray-500 hover:bg-gray-600'
              }`}
            >
              <CheckIcon className="h-4 w-4" />
              {verified ? 'Finalizar' : 'Cerrar (pendiente de verificar)'}
            </button>
          ) : (
            <button
              onClick={next}
              disabled={!canAdvance || savingEmail}
              className="inline-flex items-center gap-1 rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {savingEmail ? 'Guardando…' : 'Siguiente'}{' '}
              <ArrowRightIcon className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Pista de por qué está bloqueado el botón. */}
        {!last && !canAdvance && (
          <div className="flex items-center gap-1.5 border-t border-gray-50 bg-amber-50/60 px-5 py-2 text-[11px] text-amber-700">
            <ExclamationTriangleIcon className="h-4 w-4 flex-none" />
            {current.gate === 'email'
              ? 'Escribe un correo válido para continuar.'
              : 'Marca la casilla cuando completes este paso para continuar.'}
          </div>
        )}
      </div>
    </div>
  );
}
