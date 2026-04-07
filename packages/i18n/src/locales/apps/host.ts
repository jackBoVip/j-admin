import type { LocaleModule } from '@j-admin/contracts';

import { hostAuthEnUs } from '../en-US/apps/host/auth';
import { hostCommonEnUs } from '../en-US/apps/host/common';
import { hostMenuEnUs } from '../en-US/apps/host/menu';
import { hostPreferencesEnUs } from '../en-US/apps/host/preferences';
import { hostAuthZhCn } from '../zh-CN/apps/host/auth';
import { hostCommonZhCn } from '../zh-CN/apps/host/common';
import { hostMenuZhCn } from '../zh-CN/apps/host/menu';
import { hostPreferencesZhCn } from '../zh-CN/apps/host/preferences';

/**
 * 基座应用的内置多语言模块集合。
 *
 * 按命名空间拆分为 `common`、`menu`、`preferences`，并同时提供中文与英文资源。
 */
export const hostLocaleModules: LocaleModule[] = [
  {
    namespace: 'auth',
    resources: {
      'zh-CN': hostAuthZhCn,
      'en-US': hostAuthEnUs,
    },
  },
  {
    namespace: 'common',
    resources: {
      'zh-CN': hostCommonZhCn,
      'en-US': hostCommonEnUs,
    },
  },
  {
    namespace: 'menu',
    resources: {
      'zh-CN': hostMenuZhCn,
      'en-US': hostMenuEnUs,
    },
  },
  {
    namespace: 'preferences',
    resources: {
      'zh-CN': hostPreferencesZhCn,
      'en-US': hostPreferencesEnUs,
    },
  },
];
