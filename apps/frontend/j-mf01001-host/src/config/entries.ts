import type { AppName } from '@j-admin/contracts';

export const microAppEntries: Record<AppName, string> = {
  'j-mf03110-user-center': import.meta.env.VITE_MF03110_USER_CENTER_ENTRY ?? 'http://localhost:7101',
  'j-mf04110-order-center': import.meta.env.VITE_MF04110_ORDER_CENTER_ENTRY ?? 'http://localhost:7102',
  'j-mf01110-system-admin': import.meta.env.VITE_MF01110_SYSTEM_ADMIN_ENTRY ?? 'http://localhost:7103',
};
