import type { LocaleModule } from '@j-admin/contracts';

import { orderEnUs } from '../en-US/apps/order';
import { systemEnUs } from '../en-US/apps/system';
import { userEnUs } from '../en-US/apps/user';
import { orderZhCn } from '../zh-CN/apps/order';
import { systemZhCn } from '../zh-CN/apps/system';
import { userZhCn } from '../zh-CN/apps/user';

export const userLocaleModule: LocaleModule = {
  namespace: 'user',
  resources: {
    'zh-CN': userZhCn,
    'en-US': userEnUs,
  },
};

export const orderLocaleModule: LocaleModule = {
  namespace: 'order',
  resources: {
    'zh-CN': orderZhCn,
    'en-US': orderEnUs,
  },
};

export const systemLocaleModule: LocaleModule = {
  namespace: 'system',
  resources: {
    'zh-CN': systemZhCn,
    'en-US': systemEnUs,
  },
};

export const microAppLocaleModules: LocaleModule[] = [
  userLocaleModule,
  orderLocaleModule,
  systemLocaleModule,
];
