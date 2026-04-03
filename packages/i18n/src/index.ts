/**
 * @file 基于 i18next 的国际化实例创建、基础语言包与语言模块工厂。
 * @packageDocumentation
 */

import { createInstance, type Resource } from 'i18next';
import { initReactI18next } from 'react-i18next';

import { localeKeys, type LocaleKey, type LocaleModule } from '@j-admin/contracts';

/** 基座内置的公共与菜单等命名空间资源，可与业务模块合并。 */
export const baseLocaleModules: LocaleModule[] = [
  {
    namespace: 'common',
    resources: {
      'zh-CN': {
        title: '微前端管理平台',
        dashboard: '仪表盘',
        language: '语言',
        theme: '主题',
        updated: '最近同步',
        permission: '权限',
        microApp: '微应用',
        standalone: '独立运行',
        embedded: '嵌入运行',
        shellMessage: '来自宿主应用的消息',
        childMessage: '来自子应用的消息',
      },
      'en-US': {
        title: 'Micro Frontend Admin Platform',
        dashboard: 'Dashboard',
        language: 'Language',
        theme: 'Theme',
        updated: 'Last sync',
        permission: 'Permission',
        microApp: 'Micro app',
        standalone: 'Standalone',
        embedded: 'Embedded',
        shellMessage: 'Message from host',
        childMessage: 'Message from child app',
      },
    },
  },
  {
    namespace: 'menu',
    resources: {
      'zh-CN': {
        dashboard: '平台概览',
        users: '用户应用',
        orders: '订单应用',
        system: '系统应用',
      },
      'en-US': {
        dashboard: 'Overview',
        users: 'User App',
        orders: 'Order App',
        system: 'System App',
      },
    },
  },
];

/**
 * 将多个 {@link LocaleModule} 合并为 i18next 所需的 `resources` 结构。
 * @param modules - 语言模块列表
 * @returns 按语言键分组的资源映射
 */
function mergeLocaleModules(modules: LocaleModule[]) {
  return modules.reduce<Resource>((resourceMap, module) => {
    for (const localeKey of localeKeys) {
      const localeBucket = (resourceMap[localeKey] ??= {});
      localeBucket[module.namespace] = module.resources[localeKey];
    }

    return resourceMap;
  }, {});
}

/**
 * 创建并初始化 i18next 实例（已接入 `react-i18next`）。
 * @param options.modules - 额外合并的语言模块，默认 `[]`
 * @param options.lng - 初始语言，默认 `zh-CN`
 * @returns 初始化完成的 i18next 实例
 */
export async function createI18n({
  modules = [],
  lng = 'zh-CN',
}: {
  modules?: LocaleModule[];
  lng?: LocaleKey;
} = {}) {
  const instance = createInstance();

  await instance.use(initReactI18next).init({
    resources: mergeLocaleModules([...baseLocaleModules, ...modules]),
    lng,
    fallbackLng: 'en-US',
    supportedLngs: [...localeKeys],
    defaultNS: 'common',
    interpolation: {
      escapeValue: false,
    },
  });

  return instance;
}

/**
 * 构造一个 {@link LocaleModule}，便于插件或应用注册命名空间资源。
 * @param namespace - i18next 命名空间
 * @param resources - 各语言键下的键值对
 */
export function createLocaleModule(namespace: string, resources: LocaleModule['resources']): LocaleModule {
  return {
    namespace,
    resources,
  };
}
