// Sonido del aviso de consignación: una campana corta (Web Audio, muy
// compatible) + la voz (Web Speech). Ambas requieren que el usuario haya
// interactuado con la página al menos una vez (política de autoplay); por eso
// se "desbloquean" en el primer clic/tecla con primeAudio().

let audioCtx = null; // contexto compartido (se resume en el gesto)
let cachedVoices = [];
let voicePrimed = false; // la locución-prime inaudible se hace una sola vez

function getCtx() {
  if (typeof window === 'undefined') return null;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!audioCtx) audioCtx = new AC();
  return audioCtx;
}

function loadVoices() {
  try {
    const synth = window.speechSynthesis;
    if (!synth) return cachedVoices;
    const v = synth.getVoices();
    if (v && v.length) cachedVoices = v;
  } catch {
    /* ignora */
  }
  return cachedVoices;
}

// ====== Voces reales del dispositivo ======
// En vez de 3 "perfiles" que solo cambian tono/velocidad, dejamos elegir entre
// las voces en español realmente instaladas en ESTE equipo (Verónica, Mónica,
// Jorge, Paulina, etc. en Mac; las de Microsoft/Google en Windows/Chrome).
// Cada equipo verá las que tenga; por eso la lista se calcula en el momento.

const VOICE_STORAGE_KEY = 'pegazo_voice_uri';

// Nombre legible de una voz (quita prefijos técnicos y añade la región).
function prettyLang(lang) {
  const map = {
    'es-ES': 'España',
    'es-MX': 'México',
    'es-CO': 'Colombia',
    'es-AR': 'Argentina',
    'es-US': 'EE. UU.',
    'es-419': 'Latinoamérica',
  };
  if (!lang) return '';
  const key = lang.replace('_', '-');
  return map[key] || key;
}

function voiceLabel(v) {
  const raw = (v.name || '').replace(/^(Microsoft|Google)\s+/i, '');
  const region = prettyLang(v.lang);
  return region ? `${raw} · ${region}` : raw;
}

// Lista de voces en español disponibles en este equipo, deduplicadas.
export function listSpanishVoices() {
  const voices = loadVoices();
  const es = voices.filter((v) => /^es/i.test(v.lang));
  const pool = es.length ? es : voices;
  const seen = new Set();
  const out = [];
  for (const v of pool) {
    const uri = v.voiceURI || v.name;
    if (!uri || seen.has(uri)) continue;
    seen.add(uri);
    out.push({ uri, name: v.name, lang: v.lang, label: voiceLabel(v) });
  }
  return out;
}

// Avisa cuando el navegador termina de cargar las voces (llegan en diferido en
// algunos navegadores). Devuelve una función para desuscribirse.
export function onVoicesReady(cb) {
  if (typeof window === 'undefined') return () => {};
  const synth = window.speechSynthesis;
  if (!synth) return () => {};
  const handler = () => {
    loadVoices();
    try {
      cb();
    } catch {
      /* ignora */
    }
  };
  try {
    synth.addEventListener('voiceschanged', handler);
  } catch {
    /* ignora */
  }
  // Por si ya estaban cargadas.
  if (loadVoices().length) handler();
  return () => {
    try {
      synth.removeEventListener('voiceschanged', handler);
    } catch {
      /* ignora */
    }
  };
}

export function getSelectedVoiceURI() {
  try {
    return localStorage.getItem(VOICE_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function setSelectedVoiceURI(uri) {
  try {
    if (uri) localStorage.setItem(VOICE_STORAGE_KEY, uri);
  } catch {
    /* ignora */
  }
}

// Resuelve la voz a usar: la pedida (prueba), luego la guardada, luego una voz
// en español sensata, y por último la del sistema.
function resolveVoice(uri) {
  const voices = loadVoices();
  const pick = (u) =>
    u ? voices.find((v) => (v.voiceURI || v.name) === u) : null;

  return (
    pick(uri) ||
    pick(getSelectedVoiceURI()) ||
    voices.find((v) => /es[-_]?CO/i.test(v.lang)) ||
    voices.find((v) => /es[-_]?(MX|419|US)/i.test(v.lang)) ||
    voices.find((v) => /^es/i.test(v.lang)) ||
    voices[0] ||
    null
  );
}

// Se llama desde un gesto del usuario (clic/tecla) para desbloquear audio y voz.
export function primeAudio() {
  try {
    const ctx = getCtx();
    if (ctx && ctx.state === 'suspended') ctx.resume();
  } catch {
    /* ignora */
  }
  try {
    const synth = window.speechSynthesis;
    if (synth) {
      synth.resume();
      loadVoices();
      synth.onvoiceschanged = loadVoices;
      // Locución real pero inaudible SOLO la primera vez: satisface el requisito
      // de gesto en Chrome de forma fiable (una cadena vacía no lo desbloquea).
      if (!voicePrimed) {
        const u = new SpeechSynthesisUtterance('.');
        u.volume = 0;
        synth.speak(u);
        voicePrimed = true;
      }
    }
  } catch {
    /* ignora */
  }
}

export function chime() {
  try {
    const ctx = getCtx();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume();
    const beep = (freq, start, dur) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.connect(g);
      g.connect(ctx.destination);
      o.type = 'sine';
      o.frequency.value = freq;
      const t = ctx.currentTime + start;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.35, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.start(t);
      o.stop(t + dur + 0.02);
    };
    // Dos notas tipo "ding-dong".
    beep(880, 0, 0.28);
    beep(1175, 0.18, 0.35);
  } catch {
    /* ignora */
  }
}

export function speak(text, opts = {}) {
  try {
    const synth = window.speechSynthesis;
    if (!synth || !text) return;

    const doSpeak = () => {
      try {
        // Limpia la cola (a veces queda una locución atascada que bloquea las
        // siguientes) y reanuda.
        synth.cancel();
        synth.resume();
        const u = new SpeechSynthesisUtterance(text);
        // Voz elegida (o la pedida para una prueba). Si no hay ninguna, se usa
        // la voz por defecto del sistema.
        const v = resolveVoice(opts.voiceURI);
        if (v) {
          u.voice = v;
          u.lang = v.lang || 'es-CO';
        } else {
          u.lang = 'es-CO';
        }
        u.rate = 1;
        u.pitch = 1;
        u.volume = 1;
        // Pequeño respiro tras el cancel() para evitar la carrera en Chrome.
        setTimeout(() => {
          try {
            synth.speak(u);
          } catch {
            /* ignora */
          }
        }, 60);
      } catch {
        /* ignora */
      }
    };

    // Si las voces aún no cargaron, esperamos el evento una sola vez (con un
    // respaldo por si no dispara) para no perder la locución.
    if (!loadVoices().length) {
      let done = false;
      const run = () => {
        if (done) return;
        done = true;
        loadVoices();
        doSpeak();
      };
      try {
        synth.addEventListener('voiceschanged', run, { once: true });
      } catch {
        /* ignora */
      }
      setTimeout(run, 300);
    } else {
      doSpeak();
    }
  } catch {
    /* el navegador puede bloquear la voz hasta que el usuario interactúe */
  }
}

// El banco manda el nombre en MAYÚSCULAS (ej. "JUAN PEREZ") y muchas voces lo
// DELETREAN (lo leen letra por letra, como una sigla). Lo pasamos a "Tipo
// Título" (primera letra de cada palabra en mayúscula, el resto en minúscula)
// para que la voz lo pronuncie como una palabra normal.
export function toSpokenName(name) {
  return String(name || '')
    .trim()
    .toLowerCase()
    .replace(/\p{L}+/gu, (w) => w.charAt(0).toUpperCase() + w.slice(1));
}

// Campana + voz con el valor y (si viene) el nombre.
// opts.voiceURI permite forzar una voz (para pruebas); por defecto usa la
// voz guardada en este equipo.
export function announceDeposit(amount, senderName, opts = {}) {
  chime();
  const name = toSpokenName(senderName);
  speak(
    `Recibiste una consignación de ${Math.round(Number(amount) || 0)} pesos${
      name ? `, de ${name}` : ''
    }`,
    opts,
  );
}

// Prueba de una voz concreta (para el selector de voces). No suena campana para
// que se aprecie bien la voz.
export function previewVoice(voiceURI) {
  speak(
    'Recibiste una consignación de cincuenta mil pesos, de Juan de prueba',
    { voiceURI },
  );
}
