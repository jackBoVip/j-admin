# @j-admin/i18n

## 作用

统一处理平台国际化初始化和语言模块注册。

## 当前能力

- 基础语言资源 `common`、`menu`、`preferences`
- `createI18n`
- `createLocaleModule`
- 子应用语言模块按需注册

## 目录约定

语言资源按“语种 + 应用/模块”拆分，避免所有文案集中在一个文件内。

```text
src/
  index.ts
  locales/
    apps/
      host.ts
    zh-CN/
      apps/
        host/
          common.ts
          menu.ts
          preferences.ts
    en-US/
      apps/
        host/
          common.ts
          menu.ts
          preferences.ts
```

约定说明：

- `locales/<locale>/...`：按语种拆分资源。
- `locales/<locale>/apps/<app-name>/...`：按语种和应用拆分资源。
- `locales/apps/*.ts`：负责把同一应用下的多个 namespace 组装成 `LocaleModule[]`。
- `src/index.ts`：只负责导出公共 API 和合并语言模块，不再直接内联大段资源对象。

## 当前关键文件

- `src/index.ts`
  - i18n 实例初始化
  - `LocaleModule[]` 合并为 i18next `resources`
- `src/locales/apps/host.ts`
  - 宿主应用内置语言模块装配入口
- `src/locales/zh-CN/apps/host/*.ts`
  - 宿主中文资源
- `src/locales/en-US/apps/host/*.ts`
  - 宿主英文资源

## 新增语言资源

新增宿主或子应用语言包时，固定按下面的顺序处理：

1. 在对应语种目录下新增资源文件，例如 `src/locales/zh-CN/apps/j-mf03110-user-center/page.ts`。
2. 在另一种语种目录下补齐同名资源文件，保持目录结构对称。
3. 新增一个装配入口，例如 `src/locales/apps/j-mf03110-user-center.ts`，把不同 namespace 组装成 `LocaleModule[]`。
4. 在 `src/index.ts` 中引入并合并该模块。

## 维护建议

- 不要把新文案重新塞回 `src/index.ts`。
- 宿主和子应用各自维护自己的资源目录，不混放。
- namespace 名称保持稳定，例如 `common`、`menu`、`preferences`、`dashboard`。
- 新增文案时优先保证中英文同时落地，避免单语种漂移。
