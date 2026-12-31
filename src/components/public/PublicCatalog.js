'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  XMarkIcon,
  MagnifyingGlassIcon,
  MagnifyingGlassPlusIcon,
  ShoppingCartIcon,
  PlusIcon,
  MinusIcon,
  TrashIcon,
} from '@heroicons/react/24/outline';
import { getPublicCatalog } from '@/lib/api/routes/inventory';
import { formatCOP } from '@/lib/api/utils/utils';
import { onlyImages } from '@/lib/inventory/media';
import { CRM_FONTS_BY_ID, googleFontHref } from '@/config/crmFonts';

const DEFAULT_FONT_STACK =
  "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

// Temas visuales del catálogo/menú público (como los "skins" de la página de
// citas). Cada tema define las variables de color de la página. El color de
// acento del negocio (config.accent) manda sobre el acento del tema.
export const CATALOG_THEMES = {
  clean: {
    key: 'clean',
    label: 'Claro profesional',
    desc: 'Blanco y aireado. Sirve para cualquier negocio.',
    accent: '#d9480f',
    bg: '#f6f6f7',
    surface: '#ffffff',
    text: '#18181b',
    muted: '#71717a',
    border: '#e8e8ec',
    dark: false,
    heroBg: '#0b0b0f',
  },
  dark: {
    key: 'dark',
    label: 'Elegante oscuro',
    desc: 'Negro premium. Ideal joyería, tecnología, moda.',
    accent: '#c8962e',
    bg: '#0c0c11',
    surface: '#17171f',
    text: '#f4f4f7',
    muted: '#a1a1ad',
    border: '#282833',
    dark: true,
    heroBg: '#050508',
  },
  warm: {
    key: 'warm',
    label: 'Cálido gourmet',
    desc: 'Crema y terracota. Ideal restaurante, cafetería.',
    accent: '#b1420e',
    bg: '#faf6f0',
    surface: '#ffffff',
    text: '#241a13',
    muted: '#8a7868',
    border: '#eee3d6',
    dark: false,
    heroBg: '#1b130c',
  },
  fresh: {
    key: 'fresh',
    label: 'Fresco natural',
    desc: 'Verde suave. Ideal supermercado, saludable.',
    accent: '#107a3e',
    bg: '#f4f8f5',
    surface: '#ffffff',
    text: '#13251b',
    muted: '#5f7568',
    border: '#dfeae3',
    dark: false,
    heroBg: '#0a1a12',
  },
  bold: {
    key: 'bold',
    label: 'Moderno vibrante',
    desc: 'Azul profundo y contraste. Ideal tecnología, deporte.',
    accent: '#4f46e5',
    bg: '#0f1629',
    surface: '#1b2236',
    text: '#eef1f8',
    muted: '#97a2b6',
    border: '#2e3850',
    dark: true,
    heroBg: '#070b16',
  },
  rose: {
    key: 'rose',
    label: 'Rosa boutique',
    desc: 'Rosa elegante sobre blanco. Ideal moda y belleza.',
    accent: '#be185d',
    bg: '#fdf5f8',
    surface: '#ffffff',
    text: '#2a141d',
    muted: '#8a6472',
    border: '#f3e3ea',
    dark: false,
    heroBg: '#1d0f16',
  },
  ocean: {
    key: 'ocean',
    label: 'Azul confianza',
    desc: 'Azul claro y sobrio. Ideal servicios, salud, tecnología.',
    accent: '#1d4ed8',
    bg: '#f4f7fb',
    surface: '#ffffff',
    text: '#13213a',
    muted: '#5f7088',
    border: '#e1e8f1',
    dark: false,
    heroBg: '#0a1426',
  },
  lavender: {
    key: 'lavender',
    label: 'Lavanda suave',
    desc: 'Violeta delicado. Ideal spa, bienestar, belleza.',
    accent: '#7c3aed',
    bg: '#f7f5fc',
    surface: '#ffffff',
    text: '#1f1830',
    muted: '#6f6885',
    border: '#e9e4f3',
    dark: false,
    heroBg: '#140e22',
  },
  teal: {
    key: 'teal',
    label: 'Turquesa fresco',
    desc: 'Verde azulado limpio. Ideal salud, limpieza, bienestar.',
    accent: '#0f766e',
    bg: '#f1f8f7',
    surface: '#ffffff',
    text: '#102a27',
    muted: '#5c7a76',
    border: '#dcebe9',
    dark: false,
    heroBg: '#08201d',
  },
  coral: {
    key: 'coral',
    label: 'Coral vibrante',
    desc: 'Rosa coral enérgico. Ideal moda juvenil, postres.',
    accent: '#e11d48',
    bg: '#fdf5f5',
    surface: '#ffffff',
    text: '#2a1518',
    muted: '#8a6468',
    border: '#f4e3e4',
    dark: false,
    heroBg: '#1d0d0f',
  },
  mono: {
    key: 'mono',
    label: 'Minimal gris',
    desc: 'Blanco y gris pizarra. Ideal tecnología, minimalista.',
    accent: '#1f2937',
    bg: '#f6f7f8',
    surface: '#ffffff',
    text: '#0f172a',
    muted: '#64748b',
    border: '#e7e9ec',
    dark: false,
    heroBg: '#0b0f17',
  },
};

// Control de cantidad (− N +) reutilizable (tarjeta, detalle y carrito).
function QtyStepper({ qty, onDec, onInc, accent, size = 'md' }) {
  const btn =
    size === 'sm'
      ? 'h-7 w-7'
      : 'h-9 w-9';
  const num = size === 'sm' ? 'w-6 text-sm' : 'w-8 text-base';
  return (
    <div className="inline-flex items-center rounded-full border border-[var(--c-border)] bg-[var(--c-surface)]">
      <button
        type="button"
        onClick={onDec}
        aria-label="Quitar uno"
        className={`${btn} inline-flex items-center justify-center rounded-full text-[var(--c-text)] transition hover:opacity-70`}
      >
        <MinusIcon className="h-4 w-4" />
      </button>
      <span className={`${num} text-center font-bold tabular-nums text-[var(--c-text)]`}>
        {qty}
      </span>
      <button
        type="button"
        onClick={onInc}
        aria-label="Agregar uno"
        className={`${btn} inline-flex items-center justify-center rounded-full text-white transition hover:opacity-90`}
        style={{ backgroundColor: accent }}
      >
        <PlusIcon className="h-4 w-4" />
      </button>
    </div>
  );
}

// Página pública del catálogo/menú de un negocio de productos (restaurante,
// supermercado, zapatería, etc.). Permite armar un pedido tipo supermercado
// (carrito) y enviarlo por WhatsApp al número de pedidos del negocio. NO es un
// checkout con pago (eso es la tienda online, otro módulo): aquí el pedido se
// coordina por WhatsApp. Se monta desde /booking/[slug] cuando el negocio es de
// productos (mode === 'catalog').
export default function PublicCatalog({ slug, config = {} }) {
  const theme = CATALOG_THEMES[config.catalogTheme] || CATALOG_THEMES.clean;
  const accent = config.accent || theme.accent;
  const name = config.name || 'Catálogo';
  // Tipografía elegida por el dueño (id de crmFonts). 'system'/vacío = por
  // defecto. Se carga la fuente de Google por <link> (React 19 lo sube al head).
  const fontStack =
    CRM_FONTS_BY_ID[config.catalogFont]?.stack || DEFAULT_FONT_STACK;
  const fontHref = googleFontHref(config.catalogFont);
  // Variables de color del tema (se aplican en el contenedor raíz).
  const vars = {
    '--c-bg': theme.bg,
    '--c-surface': theme.surface,
    '--c-text': theme.text,
    '--c-muted': theme.muted,
    '--c-border': theme.border,
    '--c-accent': accent,
    '--c-font': fontStack,
  };
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState(null);
  // Detalle tipo PDP (producto seleccionado) y visor de imagen con zoom.
  const [detail, setDetail] = useState(null);
  const [detailImg, setDetailImg] = useState(0);
  const [zoom, setZoom] = useState(false); // visor abierto
  const [big, setBig] = useState(false); // nivel de zoom dentro del visor

  const openDetail = (p) => {
    setDetail(p);
    setDetailImg(0);
    setZoom(false);
    setBig(false);
  };
  // Solo FOTOS: los videos de la galería del producto se ven en la tienda.
  const detailImages = detail
    ? onlyImages(detail.images).length
      ? onlyImages(detail.images)
      : detail.image
        ? [detail.image]
        : []
    : [];
  const currentImg = detailImages[detailImg] || detailImages[0] || null;

  useEffect(() => {
    let cancel = false;
    (async () => {
      try {
        const res = await getPublicCatalog(slug);
        if (!cancel) setGroups(res?.data || []);
      } catch {
        if (!cancel) setGroups([]);
      } finally {
        if (!cancel) setLoading(false);
      }
    })();
    return () => {
      cancel = true;
    };
  }, [slug]);

  const total = useMemo(
    () => groups.reduce((n, g) => n + (g.products?.length || 0), 0),
    [groups],
  );
  const whatsapp = (config.whatsapp || '').replace(/\D/g, '');

  // Palabra según la vertical: comida = "carta/menú", resto = "catálogo".
  const isFood = [
    'RESTAURANTE',
    'COMIDA_RAPIDA',
    'CAFETERIA',
    'BAR',
    'PIZZERIA',
  ].includes(
    String(config.type || '').toUpperCase(),
  );

  // Buscador del catálogo.
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const visibleGroups = useMemo(() => {
    if (!q) return groups;
    return groups
      .map((g) => ({
        ...g,
        products: g.products.filter((p) =>
          `${p.name} ${p.description || ''}`.toLowerCase().includes(q),
        ),
      }))
      .filter((g) => g.products.length > 0);
  }, [groups, q]);

  // Estado de un producto: menú usa "disponible"; productos (con control de
  // stock) usan "en stock / agotado". Elaborados sin stock no muestran etiqueta.
  const soldOut = (p) =>
    isFood
      ? p.available === false
      : p.available === false || (p.trackStock && (p.stock ?? 0) <= 0);
  const stateLabel = (p) => {
    if (isFood) return p.available === false ? 'No disponible' : 'Disponible';
    if (!p.trackStock) return null;
    return (p.stock ?? 0) <= 0 ? 'Agotado' : 'Disponible';
  };

  // ---- Colores / variantes (el mismo producto en varios colores) ----
  const isGenericColor = (c) =>
    !c ||
    ['UNICO', 'ÚNICO', 'N/A', '-', 'DEFAULT', 'ESTANDAR', 'ESTÁNDAR'].includes(
      String(c).trim().toUpperCase(),
    );
  const variantsOf = (p) =>
    Array.isArray(p?.variants)
      ? p.variants.filter((v) => v && Number(v.stock) >= 0)
      : [];
  // Mostramos el selector de color cuando el producto tiene más de una variante
  // o un color real (no "ÚNICO"). Funciona para CUALQUIER tipo de negocio.
  const hasColors = (p) => {
    const vs = variantsOf(p);
    return vs.length > 1 || vs.some((v) => !isGenericColor(v.color) || v.size);
  };
  const soldOutVariant = (p, v) => {
    if (isFood) return p.available === false;
    if (p.available === false) return true;
    if (!p.trackStock) return false;
    return (Number(v?.stock) || 0) <= 0;
  };
  const maxQtyVariant = (p, v) =>
    p && p.trackStock && typeof v?.stock === 'number' && v.stock > 0
      ? v.stock
      : 99;
  const cartKey = (productId, variantId) =>
    variantId != null ? `${productId}:${variantId}` : `${productId}`;

  // ---- Carrito (pedido por WhatsApp; NO es checkout con pago) ----
  // Mapa { [key]: { key, id, variantId, color, size, name, price, image, qty,
  // cap } }. La clave es producto+color para que cada color sea su propia línea.
  const [cart, setCart] = useState({});
  // Color elegido por producto en la tarjeta/detalle: { [productId]: variantId }.
  const [selVariant, setSelVariant] = useState({});
  const selectedVariant = (p) => {
    const vs = variantsOf(p);
    if (!vs.length) return null;
    const chosen = selVariant[p?.id];
    if (chosen != null) return vs.find((v) => v.id === chosen) || vs[0];
    return vs.find((v) => !soldOutVariant(p, v)) || vs[0];
  };
  const [cartOpen, setCartOpen] = useState(false);
  // Persistimos el carrito en el navegador del cliente, POR TIENDA (slug), para
  // que NO se pierda al recargar la página. `cartHydrated` evita que el estado
  // inicial vacío (antes de leer localStorage) borre un carrito ya guardado.
  const cartStorageKey = `pegazo_catalog_cart:${slug}`;
  const [cartHydrated, setCartHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(cartStorageKey);
      setCart(raw ? JSON.parse(raw) : {});
    } catch {
      setCart({});
    }
    setCartHydrated(true);
  }, [cartStorageKey]);

  useEffect(() => {
    if (!cartHydrated) return;
    try {
      if (Object.keys(cart).length) {
        localStorage.setItem(cartStorageKey, JSON.stringify(cart));
      } else {
        localStorage.removeItem(cartStorageKey);
      }
    } catch {
      // Navegador sin almacenamiento (p. ej. modo privado): el carrito sigue
      // funcionando en memoria aunque no se pueda persistir.
    }
  }, [cart, cartHydrated, cartStorageKey]);

  const cartItems = useMemo(() => Object.values(cart), [cart]);
  const cartCount = useMemo(
    () => cartItems.reduce((n, it) => n + it.qty, 0),
    [cartItems],
  );
  const cartTotal = useMemo(
    () => cartItems.reduce((n, it) => n + (it.price || 0) * it.qty, 0),
    [cartItems],
  );
  const maxQty = (p) =>
    p && p.trackStock && typeof p.stock === 'number' && p.stock > 0
      ? p.stock
      : 99;
  const addToCart = (p, variant = null) => {
    if (!p) return;
    const v = variant;
    if (v ? soldOutVariant(p, v) : soldOut(p)) return;
    const key = cartKey(p.id, v?.id);
    const cap = v ? maxQtyVariant(p, v) : maxQty(p);
    setCart((c) => {
      const qty = Math.min((c[key]?.qty || 0) + 1, cap);
      return {
        ...c,
        [key]: {
          key,
          id: p.id,
          variantId: v?.id ?? null,
          color: v && !isGenericColor(v.color) ? v.color : null,
          size: v?.size || null,
          name: p.name,
          price: p.price || 0,
          image: p.image || null,
          qty,
          cap,
        },
      };
    });
  };
  const incItem = (id) =>
    setCart((c) => {
      const cur = c[id];
      if (!cur) return c;
      return { ...c, [id]: { ...cur, qty: Math.min(cur.qty + 1, cur.cap || 99) } };
    });
  const decItem = (id) =>
    setCart((c) => {
      const cur = c[id];
      if (!cur) return c;
      if (cur.qty <= 1) {
        const next = { ...c };
        delete next[id];
        return next;
      }
      return { ...c, [id]: { ...cur, qty: cur.qty - 1 } };
    });
  const removeItem = (id) =>
    setCart((c) => {
      const next = { ...c };
      delete next[id];
      return next;
    });
  const clearCart = () => setCart({});

  // Número al que se envía el pedido (dedicado de pedidos → contacto → vacío).
  const orderPhone = String(config.orderWhatsapp || whatsapp || '').replace(
    /\D/g,
    '',
  );
  const tomarPedido = () => {
    if (!cartItems.length || !orderPhone) return;
    const lines = cartItems.map((it) => {
      const variante = [it.color, it.size].filter(Boolean).join(' ');
      const nombre = variante ? `${it.name} (${variante})` : it.name;
      return `• ${it.qty} x ${nombre} — ${formatCOP((it.price || 0) * it.qty)}`;
    });
    const msg =
      `Hola 👋, quiero hacer un pedido en *${name}*:\n\n` +
      `${lines.join('\n')}\n\n` +
      `*Total: ${formatCOP(cartTotal)}*\n\n` +
      `Quedo atento/a para coordinar la entrega y el pago. ¡Gracias!`;
    window.open(
      `https://wa.me/${orderPhone}?text=${encodeURIComponent(msg)}`,
      '_blank',
      'noopener,noreferrer',
    );
  };

  // Barra de categorías: fila horizontal deslizable. Resaltamos la categoría
  // sobre la que está parado el scroll (scroll-spy) y la centramos en la barra.
  const catBarRef = useRef(null);

  // Scroll-spy: marca activa la categoría cuya sección está bajo la barra fija.
  useEffect(() => {
    if (!visibleGroups.length) return;
    const onScroll = () => {
      const offset = 140; // alto aproximado de la barra fija
      let current = visibleGroups[0]?.id;
      for (const g of visibleGroups) {
        const el = document.getElementById(`cat-${g.id}`);
        if (el && el.getBoundingClientRect().top - offset <= 0) current = g.id;
      }
      if (current != null) setActive((prev) => (prev === current ? prev : current));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [visibleGroups]);

  // Centra en la barra la categoría activa cuando cambia.
  useEffect(() => {
    const bar = catBarRef.current;
    if (!bar || active == null) return;
    const chip = bar.querySelector(`[data-cat="${active}"]`);
    if (chip) chip.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }, [active]);

  return (
    <div
      className="min-h-screen bg-[var(--c-bg)] text-[var(--c-text)]"
      style={{ ...vars, fontFamily: 'var(--c-font)' }}
    >
      {fontHref && <link rel="stylesheet" href={fontHref} />}
      {/* Encabezado de marca: fila compacta (logo + nombre + carrito) */}
      <header className="border-b border-[var(--c-border)] bg-[var(--c-surface)]">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-3.5">
          {config.logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={config.logo}
              alt={name}
              className="h-12 w-12 flex-none rounded-2xl object-contain ring-1 ring-black/10"
            />
          ) : null}
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-lg font-black tracking-tight text-[var(--c-text)] sm:text-xl">
              {name}
            </h1>
            {config.tagline ? (
              <p className="truncate text-xs text-[var(--c-muted)]">
                {config.tagline}
              </p>
            ) : (
              <p className="text-xs font-semibold" style={{ color: accent }}>
                {isFood ? 'Nuestra carta' : 'Nuestro catálogo'}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label="Ver pedido"
            className="relative inline-flex h-11 w-11 flex-none items-center justify-center rounded-full border border-[var(--c-border)] bg-[var(--c-bg)] text-[var(--c-text)] transition hover:opacity-80"
          >
            <ShoppingCartIcon className="h-5 w-5" />
            {cartCount > 0 && (
              <span
                className="absolute -right-1 -top-1 inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full px-1 text-[10px] font-bold text-white ring-2 ring-[var(--c-surface)]"
                style={{ backgroundColor: accent }}
              >
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Barra FIJA: buscador + categorías (queda pegada arriba al desplazar) */}
      <div className="sticky top-0 z-30 border-b border-[var(--c-border)] bg-[var(--c-surface)]/95 shadow-sm backdrop-blur">
        <div className="mx-auto max-w-5xl space-y-2 px-4 py-2.5">
          {/* Buscador */}
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--c-muted)]" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Buscar en ${isFood ? 'la carta' : 'el catálogo'}…`}
              className="w-full rounded-full border border-[var(--c-border)] bg-[var(--c-bg)] py-2 pl-9 pr-9 text-sm text-[var(--c-text)] placeholder:text-[var(--c-muted)] focus:outline-none focus:ring-2 focus:ring-black/5"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--c-muted)] hover:opacity-70"
              >
                <XMarkIcon className="h-4 w-4" />
              </button>
            )}
          </div>
          {/* Categorías: fila horizontal deslizable. La categoría sobre la que
              está parado el scroll se resalta y se centra automáticamente. */}
          {visibleGroups.length > 1 && (
            <div
              ref={catBarRef}
              className="flex items-center gap-2 overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
            >
              {visibleGroups.map((g) => (
                <a
                  key={g.id}
                  href={`#cat-${g.id}`}
                  data-cat={g.id}
                  onClick={() => setActive(g.id)}
                  className={`flex-none whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                    active === g.id
                      ? 'border-transparent text-white'
                      : 'border-[var(--c-border)] bg-[var(--c-surface)] text-[var(--c-muted)] hover:opacity-80'
                  }`}
                  style={active === g.id ? { backgroundColor: accent } : undefined}
                >
                  {g.title}
                </a>
              ))}
            </div>
          )}
        </div>
      </div>

      <main className="mx-auto max-w-5xl px-4 py-6">
        {loading ? (
          <p className="py-16 text-center text-sm text-[var(--c-muted)]">
            Cargando catálogo…
          </p>
        ) : total === 0 ? (
          <div className="rounded-2xl border border-dashed border-[var(--c-border)] bg-[var(--c-surface)] py-16 text-center">
            <p className="text-sm text-[var(--c-muted)]">
              Este negocio aún no tiene productos publicados.
            </p>
          </div>
        ) : visibleGroups.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[var(--c-border)] bg-[var(--c-surface)] py-16 text-center">
            <p className="text-sm text-[var(--c-muted)]">
              No encontramos resultados para “{query}”.
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {visibleGroups.map((g) => (
              <section key={g.id} id={`cat-${g.id}`} className="scroll-mt-28">
                <div className="mb-3.5 flex items-center gap-2.5">
                  <span
                    className="h-6 w-1.5 rounded-full"
                    style={{ backgroundColor: accent }}
                  />
                  <h2 className="text-lg font-black tracking-tight text-[var(--c-text)] sm:text-xl">
                    {g.title}
                  </h2>
                  <span
                    className="rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums"
                    style={{ backgroundColor: `${accent}1a`, color: accent }}
                  >
                    {g.products.length}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                  {g.products.map((p) => (
                    <div
                      key={p.id}
                      className="group relative flex flex-col overflow-hidden rounded-2xl border border-[var(--c-border)] bg-[var(--c-surface)] shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-lg"
                    >
                      <button
                        type="button"
                        onClick={() => openDetail(p)}
                        className="flex flex-1 flex-col text-left"
                      >
                      <div className="relative aspect-square w-full overflow-hidden bg-[var(--c-bg)]">
                        {p.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={p.image}
                            alt={p.name}
                            loading="lazy"
                            className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-105 ${
                              soldOut(p) ? 'opacity-50 grayscale' : ''
                            }`}
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-[var(--c-muted)] opacity-50">
                            <span className="text-3xl">🛍️</span>
                          </div>
                        )}
                        {/* Disponibilidad: stock (productos) o disponible (menú) */}
                        {stateLabel(p) && (
                          <span
                            className={`absolute left-1.5 top-1.5 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              soldOut(p)
                                ? 'bg-red-100 text-red-700'
                                : 'bg-emerald-100 text-emerald-700'
                            }`}
                          >
                            {stateLabel(p)}
                          </span>
                        )}
                        {onlyImages(p.images).length > 1 && (
                          <span className="absolute bottom-1.5 right-1.5 rounded-full bg-black/55 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                            {onlyImages(p.images).length} fotos
                          </span>
                        )}
                      </div>
                      <div className="flex flex-1 flex-col gap-1 p-3">
                        <h3 className="line-clamp-2 text-sm font-semibold text-[var(--c-text)]">
                          {p.name}
                        </h3>
                        {/* Etiquetas (features) */}
                        {p.tags?.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {p.tags.slice(0, 3).map((tg, i) => (
                              <span
                                key={i}
                                className="rounded-full bg-[var(--c-bg)] px-2 py-0.5 text-[10px] font-medium text-[var(--c-muted)]"
                              >
                                {tg}
                              </span>
                            ))}
                          </div>
                        )}
                        {p.description && (
                          <p className="line-clamp-2 text-xs text-[var(--c-muted)]">
                            {p.description}
                          </p>
                        )}
                        <p
                          className="mt-auto pt-1 text-base font-extrabold tabular-nums"
                          style={{ color: accent }}
                        >
                          {formatCOP(p.price)}
                        </p>
                      </div>
                      </button>

                      {/* Acción: color (si aplica) + agregar / cantidad */}
                      <div className="flex flex-col gap-2 px-3 pb-3">
                        {hasColors(p) && (
                          <div className="flex flex-wrap gap-1">
                            {variantsOf(p).map((v) => {
                              const vSold = soldOutVariant(p, v);
                              const sel = selectedVariant(p);
                              const isSel = sel && sel.id === v.id;
                              return (
                                <button
                                  key={v.id}
                                  type="button"
                                  disabled={vSold}
                                  onClick={() =>
                                    setSelVariant((s) => ({
                                      ...s,
                                      [p.id]: v.id,
                                    }))
                                  }
                                  className={`rounded-full border px-2 py-0.5 text-[11px] transition ${
                                    isSel
                                      ? 'border-[var(--c-accent)] font-semibold text-[var(--c-accent)]'
                                      : 'border-[var(--c-border)] text-[var(--c-muted)]'
                                  } ${
                                    vSold
                                      ? 'cursor-not-allowed line-through opacity-40'
                                      : 'hover:border-[var(--c-accent)]'
                                  }`}
                                >
                                  {isGenericColor(v.color) ? 'Estándar' : v.color}
                                  {v.size ? ` ${v.size}` : ''}
                                </button>
                              );
                            })}
                          </div>
                        )}
                        {(() => {
                          const colored = hasColors(p);
                          const sel = colored ? selectedVariant(p) : null;
                          const key = cartKey(p.id, colored ? sel?.id : null);
                          const inCart = cart[key];
                          const sold = colored
                            ? soldOutVariant(p, sel)
                            : soldOut(p);
                          if (sold) {
                            return (
                              <div className="w-full rounded-xl bg-[var(--c-bg)] py-2 text-center text-xs font-semibold text-[var(--c-muted)]">
                                {isFood ? 'No disponible' : 'Agotado'}
                              </div>
                            );
                          }
                          if (inCart) {
                            return (
                              <div className="flex items-center justify-between gap-2">
                                <QtyStepper
                                  qty={inCart.qty}
                                  onDec={() => decItem(key)}
                                  onInc={() => incItem(key)}
                                  accent={accent}
                                  size="sm"
                                />
                                <span className="text-xs font-bold tabular-nums text-[var(--c-muted)]">
                                  {formatCOP((p.price || 0) * inCart.qty)}
                                </span>
                              </div>
                            );
                          }
                          return (
                            <button
                              type="button"
                              onClick={() => addToCart(p, sel)}
                              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl py-2 text-sm font-bold text-white transition hover:opacity-90"
                              style={{ backgroundColor: accent }}
                            >
                              <PlusIcon className="h-4 w-4" /> Agregar
                            </button>
                          );
                        })()}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </main>

      <footer className="pb-24 pt-4 text-center text-[11px] text-[var(--c-muted)] opacity-70">
        Hecho con Pegazo
      </footer>

      {/* Detalle del producto (PDP, solo lectura) */}
      {detail && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 p-3 pt-[5vh] backdrop-blur-sm"
          onClick={() => setDetail(null)}
        >
          <div
            className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl bg-[var(--c-surface)] text-[var(--c-text)] shadow-2xl"
            style={vars}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="grid grid-cols-1 overflow-y-auto md:grid-cols-2">
              {/* Galería */}
              <div className="bg-[var(--c-bg)] p-4">
                <button
                  type="button"
                  onClick={() => {
                    if (currentImg) {
                      setBig(false);
                      setZoom(true);
                    }
                  }}
                  className="group relative block aspect-square w-full overflow-hidden rounded-2xl bg-white ring-1 ring-gray-100"
                  style={{ cursor: currentImg ? 'zoom-in' : 'default' }}
                >
                  {currentImg ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={currentImg}
                      alt={detail.name}
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-5xl text-gray-300">
                      🛍️
                    </div>
                  )}
                  {currentImg && (
                    <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-black/55 px-2 py-1 text-[11px] font-semibold text-white opacity-0 transition group-hover:opacity-100">
                      <MagnifyingGlassPlusIcon className="h-3.5 w-3.5" /> Ampliar
                    </span>
                  )}
                </button>
                {detailImages.length > 1 && (
                  <div className="mt-3 flex gap-2 overflow-x-auto">
                    {detailImages.map((u, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setDetailImg(i)}
                        className={`h-14 w-14 flex-none overflow-hidden rounded-lg ring-2 ${
                          i === detailImg ? '' : 'ring-transparent'
                        }`}
                        style={
                          i === detailImg ? { boxShadow: `0 0 0 2px ${accent}` } : undefined
                        }
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={u} alt="" className="h-full w-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
                {currentImg && (
                  <p className="mt-2 text-center text-[11px] text-[var(--c-muted)]">
                    Toca la imagen para ampliar y hacer zoom
                  </p>
                )}
              </div>

              {/* Info */}
              <div className="flex flex-col gap-3 p-5">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-xl font-bold text-[var(--c-text)]">
                    {detail.name}
                  </h2>
                  <button
                    onClick={() => setDetail(null)}
                    className="flex-none text-[var(--c-muted)] hover:opacity-70"
                  >
                    <XMarkIcon className="h-6 w-6" />
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <p
                    className="text-2xl font-extrabold tabular-nums"
                    style={{ color: accent }}
                  >
                    {formatCOP(detail.price)}
                  </p>
                  {stateLabel(detail) && (
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                        soldOut(detail)
                          ? 'bg-red-100 text-red-700'
                          : 'bg-emerald-100 text-emerald-700'
                      }`}
                    >
                      {stateLabel(detail)}
                    </span>
                  )}
                </div>
                {detail.tags?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {detail.tags.map((tg, i) => (
                      <span
                        key={i}
                        className="rounded-full bg-[var(--c-bg)] px-2.5 py-1 text-xs font-medium text-[var(--c-muted)]"
                      >
                        {tg}
                      </span>
                    ))}
                  </div>
                )}
                {detail.description && (
                  <p className="whitespace-pre-line text-sm leading-relaxed text-[var(--c-text)] opacity-90">
                    {detail.description}
                  </p>
                )}
                {detail.specs?.length > 0 && (
                  <div className="mt-1">
                    <p className="mb-1 text-[11px] font-bold uppercase tracking-wide text-[var(--c-muted)]">
                      Especificaciones
                    </p>
                    <dl className="divide-y divide-[var(--c-border)] rounded-xl border border-[var(--c-border)]">
                      {detail.specs.map((s, i) => (
                        <div
                          key={i}
                          className="flex justify-between gap-3 px-3 py-1.5 text-sm"
                        >
                          <dt className="text-[var(--c-muted)]">{s.key}</dt>
                          <dd className="text-right font-medium text-[var(--c-text)]">
                            {s.value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                )}
                {/* Acción de pedido */}
                <div className="mt-auto pt-3">
                  {hasColors(detail) && (
                    <div className="mb-3 flex flex-wrap gap-1.5">
                      {variantsOf(detail).map((v) => {
                        const vSold = soldOutVariant(detail, v);
                        const sel = selectedVariant(detail);
                        const isSel = sel && sel.id === v.id;
                        return (
                          <button
                            key={v.id}
                            type="button"
                            disabled={vSold}
                            onClick={() =>
                              setSelVariant((s) => ({
                                ...s,
                                [detail.id]: v.id,
                              }))
                            }
                            className={`rounded-full border px-3 py-1 text-xs transition ${
                              isSel
                                ? 'border-[var(--c-accent)] font-semibold text-[var(--c-accent)]'
                                : 'border-[var(--c-border)] text-[var(--c-muted)]'
                            } ${
                              vSold
                                ? 'cursor-not-allowed line-through opacity-40'
                                : 'hover:border-[var(--c-accent)]'
                            }`}
                          >
                            {isGenericColor(v.color) ? 'Estándar' : v.color}
                            {v.size ? ` ${v.size}` : ''}
                          </button>
                        );
                      })}
                    </div>
                  )}
                  {(() => {
                    const colored = hasColors(detail);
                    const sel = colored ? selectedVariant(detail) : null;
                    const key = cartKey(detail.id, colored ? sel?.id : null);
                    const inCart = cart[key];
                    const sold = colored
                      ? soldOutVariant(detail, sel)
                      : soldOut(detail);
                    if (sold) {
                      return (
                        <div className="w-full rounded-xl bg-[var(--c-bg)] py-3 text-center text-sm font-semibold text-[var(--c-muted)]">
                          {isFood
                            ? 'No disponible por ahora'
                            : 'Producto agotado'}
                        </div>
                      );
                    }
                    if (inCart) {
                      return (
                        <div className="flex items-center gap-3">
                          <QtyStepper
                            qty={inCart.qty}
                            onDec={() => decItem(key)}
                            onInc={() => incItem(key)}
                            accent={accent}
                          />
                          <button
                            type="button"
                            onClick={() => {
                              setDetail(null);
                              setCartOpen(true);
                            }}
                            className="flex-1 rounded-xl py-3 text-sm font-bold text-white transition hover:opacity-90"
                            style={{ backgroundColor: accent }}
                          >
                            Ver pedido
                          </button>
                        </div>
                      );
                    }
                    return (
                      <button
                        type="button"
                        onClick={() => addToCart(detail, sel)}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold text-white transition hover:opacity-90"
                        style={{ backgroundColor: accent }}
                      >
                        <PlusIcon className="h-5 w-5" /> Agregar al pedido
                      </button>
                    );
                  })()}
                  <p className="pt-2 text-[11px] text-[var(--c-muted)]">
                    El precio y la disponibilidad los confirma el negocio al tomar
                    tu pedido.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Visor con zoom (lightbox) */}
      {detail && zoom && currentImg && (
        <div
          className="fixed inset-0 z-[60] bg-black/90"
          onClick={() => setZoom(false)}
        >
          <div className="h-full w-full overflow-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex min-h-full min-w-full items-center justify-center p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={currentImg}
                alt={detail.name}
                onClick={() => setBig((b) => !b)}
                className={big ? 'w-[180%] max-w-none' : 'max-h-[88vh] max-w-full'}
                style={{ cursor: big ? 'zoom-out' : 'zoom-in' }}
              />
            </div>
          </div>
          <button
            onClick={() => setZoom(false)}
            className="absolute right-4 top-4 rounded-full bg-white/15 p-2 text-white ring-1 ring-white/25 hover:bg-white/25"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
          <p className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 text-[11px] text-white/70">
            Toca la imagen para {big ? 'alejar' : 'acercar'}
          </p>
        </div>
      )}

      {/* Contacto por WhatsApp (consulta; distinto del pedido). Sube cuando hay
          barra de pedido para no taparla. */}
      {whatsapp && (
        <a
          href={`https://wa.me/${whatsapp}`}
          target="_blank"
          rel="noopener noreferrer"
          className={`fixed right-5 z-40 inline-flex items-center gap-2 rounded-full px-4 py-3 text-sm font-bold text-white shadow-lg transition-all ${
            cartCount > 0 ? 'bottom-24' : 'bottom-5'
          }`}
          style={{ backgroundColor: '#25D366' }}
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current">
            <path d="M.057 24l1.687-6.163a11.867 11.867 0 01-1.587-5.945C.16 5.335 5.495 0 12.05 0a11.82 11.82 0 018.413 3.488 11.82 11.82 0 013.48 8.414c-.003 6.557-5.338 11.892-11.893 11.892a11.9 11.9 0 01-5.688-1.448L.057 24zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884a9.82 9.82 0 001.517 5.248l-.999 3.648 3.971-1.615z" />
          </svg>
          Consultar
        </a>
      )}

      {/* Barra de pedido fija (aparece al agregar algo) */}
      {cartCount > 0 && !cartOpen && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--c-border)] bg-[var(--c-surface)]/95 backdrop-blur">
          <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-3">
            <div className="min-w-0">
              <p className="text-[11px] text-[var(--c-muted)]">
                {cartCount} {cartCount === 1 ? 'producto' : 'productos'}
              </p>
              <p
                className="truncate text-lg font-extrabold tabular-nums"
                style={{ color: accent }}
              >
                {formatCOP(cartTotal)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="ml-auto inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-white shadow transition hover:opacity-90"
              style={{ backgroundColor: accent }}
            >
              <ShoppingCartIcon className="h-5 w-5" /> Ver pedido
            </button>
          </div>
        </div>
      )}

      {/* Carrito (drawer): revisar el pedido y tomarlo por WhatsApp */}
      {cartOpen && (
        <div className="fixed inset-0 z-[55]">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setCartOpen(false)}
          />
          <div
            className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-[var(--c-surface)] text-[var(--c-text)] shadow-2xl"
            style={{ ...vars, fontFamily: 'var(--c-font)' }}
          >
            {/* Cabecera */}
            <div className="flex items-center justify-between border-b border-[var(--c-border)] px-4 py-3">
              <h2 className="flex items-center gap-2 text-base font-bold">
                <ShoppingCartIcon className="h-5 w-5" /> Tu pedido
              </h2>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="text-[var(--c-muted)] hover:opacity-70"
                aria-label="Cerrar"
              >
                <XMarkIcon className="h-6 w-6" />
              </button>
            </div>

            {/* Lista */}
            {cartItems.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center">
                <ShoppingCartIcon className="h-10 w-10 text-[var(--c-muted)] opacity-50" />
                <p className="text-sm text-[var(--c-muted)]">
                  Tu pedido está vacío. Agrega productos del catálogo.
                </p>
                <button
                  type="button"
                  onClick={() => setCartOpen(false)}
                  className="mt-1 rounded-xl px-4 py-2 text-sm font-bold text-white"
                  style={{ backgroundColor: accent }}
                >
                  Ver catálogo
                </button>
              </div>
            ) : (
              <div className="flex-1 space-y-3 overflow-y-auto p-4">
                {cartItems.map((it) => (
                  <div
                    key={it.key ?? it.id}
                    className="flex gap-3 rounded-2xl border border-[var(--c-border)] p-2.5"
                  >
                    <div className="h-16 w-16 flex-none overflow-hidden rounded-xl bg-[var(--c-bg)]">
                      {it.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={it.image}
                          alt={it.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-xl opacity-50">
                          🛍️
                        </div>
                      )}
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <p className="line-clamp-2 text-sm font-semibold">
                        {it.name}
                      </p>
                      {(it.color || it.size) && (
                        <p className="text-[11px] font-medium text-[var(--c-accent)]">
                          {[it.color, it.size].filter(Boolean).join(' · ')}
                        </p>
                      )}
                      <p className="text-xs text-[var(--c-muted)]">
                        {formatCOP(it.price)} c/u
                      </p>
                      <div className="mt-auto flex items-center justify-between gap-2 pt-1">
                        <QtyStepper
                          qty={it.qty}
                          onDec={() => decItem(it.key ?? it.id)}
                          onInc={() => incItem(it.key ?? it.id)}
                          accent={accent}
                          size="sm"
                        />
                        <span className="text-sm font-extrabold tabular-nums">
                          {formatCOP((it.price || 0) * it.qty)}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(it.key ?? it.id)}
                      className="flex-none self-start text-[var(--c-muted)] hover:text-red-500"
                      aria-label="Quitar"
                    >
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={clearCart}
                  className="w-full py-1 text-center text-xs font-semibold text-[var(--c-muted)] hover:text-red-500"
                >
                  Vaciar pedido
                </button>
              </div>
            )}

            {/* Pie: total + tomar pedido */}
            {cartItems.length > 0 && (
              <div className="space-y-3 border-t border-[var(--c-border)] p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-[var(--c-muted)]">Total</span>
                  <span
                    className="text-xl font-extrabold tabular-nums"
                    style={{ color: accent }}
                  >
                    {formatCOP(cartTotal)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={tomarPedido}
                  disabled={!orderPhone}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold text-white shadow transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                  style={{ backgroundColor: '#25D366' }}
                >
                  <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current">
                    <path d="M.057 24l1.687-6.163a11.867 11.867 0 01-1.587-5.945C.16 5.335 5.495 0 12.05 0a11.82 11.82 0 018.413 3.488 11.82 11.82 0 013.48 8.414c-.003 6.557-5.338 11.892-11.893 11.892a11.9 11.9 0 01-5.688-1.448L.057 24zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884a9.82 9.82 0 001.517 5.248l-.999 3.648 3.971-1.615z" />
                  </svg>
                  Tomar pedido por WhatsApp
                </button>
                {!orderPhone && (
                  <p className="text-center text-[11px] text-[var(--c-muted)]">
                    Este negocio aún no configuró un WhatsApp para pedidos.
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => setCartOpen(false)}
                  className="w-full py-1 text-center text-xs font-semibold text-[var(--c-muted)] hover:opacity-70"
                >
                  Seguir comprando
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
