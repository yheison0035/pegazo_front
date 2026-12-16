import {
  BuildingOfficeIcon,
  UsersIcon,
  ChartBarIcon,
  Cog6ToothIcon,
  TicketIcon,
  MegaphoneIcon,
  Squares2X2Icon,
  BanknotesIcon,
  ChatBubbleLeftRightIcon,
  CalendarDaysIcon,
  CodeBracketIcon,
  ShieldCheckIcon,
  ExclamationTriangleIcon,
  UserPlusIcon,
} from '@heroicons/react/24/outline';

export const PLATFORM_NAVIGATION = [
  {
    section: 'Operación',
    items: [
      {
        name: 'Empresas',
        href: '/platform/companies',
        icon: BuildingOfficeIcon,
      },
      {
        name: 'Prospectos',
        href: '/platform/leads',
        icon: UserPlusIcon,
      },
      {
        name: 'Usuarios Globales',
        href: '/platform/users',
        icon: UsersIcon,
      },
      {
        name: 'Cupones',
        href: '/platform/coupons',
        icon: TicketIcon,
      },
      {
        name: 'Comunicados',
        href: '/platform/announcements',
        icon: MegaphoneIcon,
      },
      {
        name: 'Tipos de negocio',
        href: '/platform/business-types',
        icon: Squares2X2Icon,
      },
      {
        name: 'Cuentas de pago',
        href: '/platform/payment-accounts',
        icon: BanknotesIcon,
      },
      {
        name: 'API Facturación DIAN',
        href: '/platform/fiscal-api',
        icon: CodeBracketIcon,
      },
      {
        name: 'Proveedor Tecnológico',
        href: '/platform/fiscal-pt',
        icon: ShieldCheckIcon,
      },
      {
        name: 'Soporte',
        href: '/platform/support',
        icon: ChatBubbleLeftRightIcon,
      },
      {
        name: 'Alertas de banco',
        href: '/platform/bank-alerts',
        icon: ExclamationTriangleIcon,
      },
      {
        name: 'Calendario tributario',
        href: '/platform/tax-calendar',
        icon: CalendarDaysIcon,
      },
      {
        name: 'Estadísticas Globales',
        href: '/platform/statistics',
        icon: ChartBarIcon,
      },
      {
        name: 'Configuración',
        href: '/platform/settings',
        icon: Cog6ToothIcon,
      },
    ],
  },
];
