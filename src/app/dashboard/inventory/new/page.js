'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import AlertModal from '@/components/dashboard/modals/alertModal';
import { useAuth } from '@/context/authContext';
import DinamicForm from '@/components/dashboard/form/DinamicForm';
import {
  getEmptyInventory,
  getFormFieldsInventory,
  validateProductVariants,
} from '@/lib/api/utils/inventory.config';
import useProducts from '@/lib/api/hooks/useProducts';
import { parseCOPToNumber } from '@/lib/api/utils/utils';
import LoadingOverlay from '@/components/ui/LoadingOverlay';
import Button from '@/components/ui/Button';
import InventorySpecsModal from '@/components/dashboard/inventory/inventorySpecsModal';
import EcommerceContentModal from '@/components/dashboard/inventory/ecommerceContentModal';
import AiGenerateButton from '@/components/dashboard/inventory/aiGenerateButton';
import {
  PlusIcon,
  ArrowRightIcon,
  ArrowLeftIcon,
  StarIcon,
} from '@heroicons/react/24/outline';
import { canSeeOldPrice } from '@/hooks/inventory.permissions';
import { getCategories } from '@/lib/api/routes/categories';
import { getBrands } from '@/lib/api/routes/brands';
import { getProviders } from '@/lib/api/routes/providers';
import { getLocals } from '@/lib/api/routes/locals';
import { getProductFields } from '@/config/verticalProfiles';
import { getTerms } from '@/config/terminology';
import { isFoodBusiness } from '@/lib/appointmentsAccess';

export default function NewProduct() {
  const [formData, setFormData] = useState(getEmptyInventory());
  const [alert, setAlert] = useState({ type: '', message: '', url: '' });
  const [images, setImages] = useState([]);
  const [showImages, setShowImages] = useState(false);
  const [showSpecsModal, setShowSpecsModal] = useState(false);
  const [showEcommerceModal, setShowEcommerceModal] = useState(false);
  const [deps, setDeps] = useState({ loading: true, missing: [] });
  const auth = useAuth();
  const usuario = auth?.usuario;
  const showOldPrice = canSeeOldPrice(usuario);
  const hasOnlineStore = !!(
    usuario?.company?.websiteEnabled && usuario?.company?.domain
  );
  const terms = getTerms(usuario?.company);
  // En comida el módulo es un "Menú" (carta): el texto cambia a "Agregar al menú".
  const isMenu = terms.catalogLabel === 'Menú';
  const newTitle = isMenu ? 'Agregar al menú' : `Crear ${terms.product} nuevo`;
  const newSubtitle = isMenu
    ? 'Agrega un plato o bebida a tu carta. Para platos elaborados no necesitas proveedor ni existencias.'
    : 'Ingrese la información del producto para registrar un nuevo producto.';

  // En verticales por peso (carnicería, fruver, súper) el producto arranca en kg.
  // En comida (restaurante/comida rápida/cafetería) arranca SIN control de stock
  // (los platos se elaboran al momento); el dueño lo activa para las bebidas.
  useEffect(() => {
    const type = usuario?.company?.type;
    if (
      getProductFields(type, usuario?.company?.typeProductFields).variantType ===
      'weight'
    ) {
      setFormData((prev) =>
        prev.unit === 'UNIDAD' ? { ...prev, unit: 'KG' } : prev
      );
    }
    if (isFoodBusiness(usuario)) {
      setFormData((prev) => ({ ...prev, trackStock: false }));
    }
    // Si la empresa NO tiene tienda online (publicada + dominio), el producto no
    // nace "publicado" (el campo ni se muestra); así queda todo consistente.
    const hasOnlineStore = !!(
      usuario?.company?.websiteEnabled && usuario?.company?.domain
    );
    setFormData((prev) => ({ ...prev, publishInEcommerce: hasOnlineStore }));
  }, [usuario]);

  const { createProduct, uploadProductImages, loading } = useProducts();

  // Precheck: antes de dejar llenar el formulario, verifica que la empresa ya
  // tenga sedes, categorías, marcas y proveedores. Si falta algo, se avisa con
  // enlaces directos para crearlos y no obligar a devolverse a mitad de camino.
  const checkDependencies = async () => {
    setDeps((d) => ({ ...d, loading: true }));
    try {
      const [locs, cats, brs, provs] = await Promise.all([
        getLocals({ all: true }),
        getCategories({ all: true }),
        getBrands({ all: true }),
        getProviders({ all: true }),
      ]);
      const pf = getProductFields(usuario?.company?.type, usuario?.company?.typeProductFields);
      const missing = [];
      if (!locs?.data?.length)
        missing.push({ label: 'Sedes / locales', href: '/dashboard/locals/new' });
      if (!cats?.data?.length)
        missing.push({ label: 'Categorías', href: '/dashboard/categories/new' });
      if (pf.brand && !brs?.data?.length)
        missing.push({ label: 'Marcas', href: '/dashboard/brands/new' });
      if (pf.provider && !provs?.data?.length)
        missing.push({ label: 'Proveedores', href: '/dashboard/providers/new' });
      setDeps({ loading: false, missing });
    } catch {
      // Si el chequeo falla (red/permiso), no bloqueamos: se muestra el form.
      setDeps({ loading: false, missing: [] });
    }
  };

  useEffect(() => {
    checkDependencies();
  }, []);

  const handleReset = () => {
    setFormData(getEmptyInventory());
    setImages([]);
    setShowImages(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Elaborado sin control de stock (plato): no exige cantidad ni ficha; se
    // crea una variante por defecto para que sea vendible.
    const noStock = formData.trackStock === false;
    let variants = formData.variants || [];
    if (noStock && variants.length === 0) {
      variants = [{ color: 'ÚNICO', stock: 0 }];
    }

    if (!noStock && variants.length === 0) {
      const vt = getProductFields(
        usuario?.company?.type,
        usuario?.company?.typeProductFields,
      ).variantType;
      if (vt === 'color') {
        return setAlert({
          type: 'warning',
          message: 'Agrega al menos un color con su cantidad.',
        });
      }
      // Vertical simple/peso: si no indican cantidad, queda en 0 por defecto.
      variants = [{ color: 'ÚNICO', stock: 0 }];
    }

    // Las características y especificaciones son OPCIONALES: no se exigen al crear.

    if (!noStock) {
      const check = validateProductVariants(variants, usuario);
      if (!check.ok) {
        return setAlert({ type: 'warning', message: check.message });
      }
    }

    // En verticales sin color (simple/peso) la variante no lleva color: se
    // guarda 'ÚNICO' para que el backend tenga un valor válido.
    const normVariants = (variants || []).map((v) => ({
      ...v,
      color: String(v.color || '').trim() || 'ÚNICO',
      stock: Number(v.stock) || 0,
    }));

    // "Seguir vendiendo sin stock" solo tiene sentido sin existencias: si hay
    // stock real se fuerza a OFF (evita el estado contradictorio bajo pedido +
    // stock, que hacía que la tienda mostrara disponibilidad ilimitada).
    const totalStock = normVariants.reduce(
      (s, v) => s + (Number(v.stock) || 0),
      0,
    );

    const payload = {
      ...formData,
      variants: normVariants,
      allowBackorder: totalStock > 0 ? false : !!formData.allowBackorder,
      purchasePrice: parseCOPToNumber(formData.purchasePrice) || 0,
      salePrice: parseCOPToNumber(formData.salePrice),
      oldPrice: parseCOPToNumber(formData.oldPrice),
      onlinePrice: parseCOPToNumber(formData.onlinePrice),
    };

    try {
      const response = await createProduct(payload);
      const productId = response?.data?.id;

      if (!productId) {
        throw new Error('No se pudo obtener el ID del producto');
      }

      await uploadProductImages(productId, images);

      setAlert({
        type: 'success',
        message: 'Producto creado correctamente.',
        url: '/dashboard/inventory',
      });
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.message || 'Error al crear producto',
      });
    }
  };

  const canOpenSpecsModal = () => {
    if (!formData.name || !formData.salePrice) {
      setAlert({
        type: 'warning',
        message:
          'Completa todos los campos para incluirle sus caracteristicas y especificaciones.',
      });
      return;
    }
    setShowSpecsModal(true);
  };

  // Mientras verifica las dependencias.
  if (deps.loading) {
    return (
      <div className="max-w-full mx-auto bg-white shadow-lg rounded-2xl p-8 mt-6 border border-gray-100">
        <p className="text-sm text-gray-500">Verificando requisitos previos...</p>
      </div>
    );
  }

  // Faltan requisitos: se avisa con enlaces para crearlos antes de continuar.
  if (deps.missing.length > 0) {
    return (
      <div className="max-w-2xl mx-auto bg-white shadow-lg rounded-2xl p-8 mt-6 border border-gray-100">
        <h2 className="text-2xl font-bold text-gray-800">
          Antes de crear un producto
        </h2>
        <p className="text-sm text-gray-500 mt-1">
          Para registrar productos primero necesitas tener esto creado. Así no
          tendrás que devolverte a mitad del formulario.
        </p>

        <div className="mt-6 space-y-3">
          {deps.missing.map((m) => (
            <Link
              key={m.href}
              href={m.href}
              className="flex items-center justify-between rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 transition hover:border-orange-400"
            >
              <span className="font-medium text-gray-800">
                Registra tus <span className="text-orange-600">{m.label}</span>
              </span>
              <ArrowRightIcon className="h-5 w-5 text-orange-600" />
            </Link>
          ))}
        </div>

        <div className="mt-6 flex items-center gap-3">
          <Button
            variant="primary"
            type="button"
            onClick={checkDependencies}
          >
            Ya los creé, reintentar
          </Button>
          <Button
            variant="secondary"
            icon={ArrowLeftIcon}
            href="/dashboard/inventory"
          >
            Volver al inventario
          </Button>
        </div>
      </div>
    );
  }

  return (
    <>
      <LoadingOverlay
        show={loading}
        text="Creando producto, por favor espera..."
      />
      <div className="max-w-full mx-auto bg-white shadow-lg rounded-2xl p-8 mt-6 border border-gray-100">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div>
            <h2 className="text-3xl font-bold text-gray-800">
              {newTitle}
            </h2>
            <p className="text-sm text-gray-500 mt-1">{newSubtitle}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <AiGenerateButton
              name={formData.name}
              field="description"
              label="Generar descripción con IA"
              onResult={({ data, error }) => {
                if (error)
                  return setAlert({ type: 'warning', message: error, url: '' });
                setFormData((prev) => ({
                  ...prev,
                  description: data?.description || prev.description,
                }));
              }}
            />
            {showOldPrice && (
              <Button
                variant="add"
                icon={PlusIcon}
                type="button"
                onClick={canOpenSpecsModal}
              >
                Características y especificaciones
              </Button>
            )}
            {hasOnlineStore && formData.publishInEcommerce && (
              <Button
                variant="add"
                icon={StarIcon}
                type="button"
                onClick={() => setShowEcommerceModal(true)}
              >
                Producto estrella (tienda online)
              </Button>
            )}
          </div>
        </div>

        <DinamicForm
          formData={formData}
          formFields={getFormFieldsInventory(usuario)}
          setFormData={setFormData}
          handleSubmit={handleSubmit}
          handleReset={handleReset}
          loading={loading}
          mode="new"
          usuario={usuario}
          module="inventory"
          images={images}
          setImages={setImages}
          showImages={showImages}
          setShowImages={setShowImages}
        />

        <AlertModal
          type={alert.type}
          message={alert.message}
          onClose={() => setAlert({ type: '', message: '', url: '' })}
          url={alert.url}
        />

        <InventorySpecsModal
          open={showSpecsModal}
          onClose={() => setShowSpecsModal(false)}
          formData={formData}
          setFormData={setFormData}
        />

        <EcommerceContentModal
          open={showEcommerceModal}
          onClose={() => setShowEcommerceModal(false)}
          formData={formData}
          setFormData={setFormData}
          productId={null}
        />
      </div>
    </>
  );
}
