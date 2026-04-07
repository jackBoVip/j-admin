/**
 * @file 基于 i18next 的国际化实例创建、基础语言包与语言模块工厂。
 * @packageDocumentation
 */

import { createInstance, type Resource } from 'i18next';
import { initReactI18next } from 'react-i18next';

import {
  localeKeys,
  type LocaleKey,
  type LocaleModule,
} from '@j-admin/contracts';
import { hostLocaleModules } from './locales/apps/host';
import {
  microAppLocaleModules,
  orderLocaleModule,
  systemLocaleModule,
  userLocaleModule,
} from './locales/apps/micro-apps';

/** 基座内置的公共与菜单等命名空间资源，可与业务模块合并。 */
export const baseLocaleModules: LocaleModule[] = [
  ...hostLocaleModules,
  ...microAppLocaleModules,
];
export {
  hostLocaleModules,
  microAppLocaleModules,
  orderLocaleModule,
  systemLocaleModule,
  userLocaleModule,
};

/**
 * 将多个 {@link LocaleModule} 合并为 i18next 所需的 `resources` 结构。
 * @param modules - 语言模块列表
 * @returns 按语言键分组的资源映射
 */
function mergeLocaleModules(modules: LocaleModule[]) {
  // i18next 要求 resources 结构为 resources[locale][namespace] = messages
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
export function createLocaleModule(
  namespace: string,
  resources: LocaleModule['resources'],
): LocaleModule {
  return {
    namespace,
    resources,
  };
}
