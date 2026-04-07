/**
 * @file micro-app 启动与注册、基座↔子应用桥接事件、子应用数据 API 及 `<micro-app>` 容器组件。
 * @packageDocumentation
 */

import '@micro-zoe/micro-app/polyfill/jsx-custom-event';
import microApp from '@micro-zoe/micro-app';
import { createElement, type ReactNode } from 'react';

import type { AppManifest, ShellBridgeSnapshot } from '@j-admin/contracts';

/** micro-app 是否已完成启动的内部标记。 */
let started = false;

/** 在子应用 iframe/沙箱中扩展后的 `window` 类型（micro-app 注入字段）。 */
type MicroAppWindow = Window & {
  __MICRO_APP_ENVIRONMENT__?: boolean;
  __MICRO_APP_BASE_ROUTE__?: string;
  microApp?: {
    getData: () => unknown;
    dispatch: (data: unknown) => void;
    addDataListener: (
      listener: (data: unknown) => void,
      autoTrigger?: boolean,
    ) => void;
    removeDataListener: (listener: (data: unknown) => void) => void;
  };
};

/** 获取当前窗口并断言为 {@link MicroAppWindow}。 */
function getMicroWindow() {
  return window as MicroAppWindow;
}

/** 子应用通过 `dispatch` / `data` 变更传递的结构化消息。 */
export interface MicroAppMessage {
  type: string;
  payload?: unknown;
}

/**
 * 启动 micro-app 运行时（幂等，重复调用无效）。
 * 关闭内存路由，在 `mounted` 生命周期打日志。
 */
export function startMicroApp() {
  if (started) {
    return;
  }

  microApp.start({
    'disable-memory-router': true,
    lifeCycles: {
      mounted() {
        console.info('[micro-app] mounted');
      },
    },
  });

  started = true;
}

/**
 * 将微应用清单数组转为以 `name` 为键的字典，便于按名查找。
 * @param manifests - {@link AppManifest} 列表
 */
export function registerMicroApps(manifests: AppManifest[]) {
  return manifests.reduce<Record<string, AppManifest>>(
    (accumulator, manifest) => {
      accumulator[manifest.name] = manifest;
      return accumulator;
    },
    {},
  );
}

/**
 * 在基座 `window` 上派发自定义桥接事件，事件名为 `j-admin:${type}`。
 * @param type - 事件类型后缀（不含 `j-admin:` 前缀）
 * @param payload - 事件携带数据
 */
export function emitBridgeEvent<T = unknown>(type: string, payload: T) {
  window.dispatchEvent(
    new CustomEvent(`j-admin:${type}`, {
      detail: payload,
    }),
  );
}

/**
 * 监听基座桥接事件 `j-admin:${type}`。
 * @param type - 事件类型后缀
 * @param listener - 收到 `detail` 时的回调
 * @returns 取消监听的函数
 */
export function onBridgeEvent<T = unknown>(
  type: string,
  listener: (payload: T) => void,
) {
  const handler = (event: Event) => {
    listener((event as CustomEvent<T>).detail);
  };

  window.addEventListener(`j-admin:${type}`, handler);

  return () => {
    window.removeEventListener(`j-admin:${type}`, handler);
  };
}

/**
 * 判断是否运行在 micro-app 子应用环境中。
 * @returns 子应用内为 `true`，基座独立页为 `false`
 */
export function isMicroAppEnvironment() {
  return Boolean(getMicroWindow().__MICRO_APP_ENVIRONMENT__);
}

/**
 * 获取子应用基座路由前缀（由 micro-app 注入）。
 * @returns 有注入则返回该字符串，否则 `'/'`
 */
export function getMicroAppBaseRoute() {
  return getMicroWindow().__MICRO_APP_BASE_ROUTE__ || '/';
}

/**
 * 读取当前子应用从基座注入的数据快照（`microApp.getData()`）。
 * @typeParam T - 期望的数据形状，默认 {@link ShellBridgeSnapshot}
 */
export function getMicroAppData<T = ShellBridgeSnapshot>() {
  return (getMicroWindow().microApp?.getData() as T | undefined) ?? undefined;
}

/**
 * 订阅基座向子应用下发的数据变化。
 * @param listener - 数据更新回调
 * @param autoTrigger - 是否在注册时立即用当前数据触发一次，默认 `true`
 * @returns 取消订阅函数；非子应用环境返回空操作函数
 * @typeParam T - 数据形状，默认 {@link ShellBridgeSnapshot}
 */
export function addMicroAppDataListener<T = ShellBridgeSnapshot>(
  listener: (data: T) => void,
  autoTrigger = true,
) {
  const microAppInstance = getMicroWindow().microApp;

  if (!microAppInstance) {
    return () => undefined;
  }

  const handler = (data: unknown) => listener(data as T);

  microAppInstance.addDataListener(handler, autoTrigger);

  return () => {
    microAppInstance.removeDataListener(handler);
  };
}

/**
 * 子应用向基座回传数据（`microApp.dispatch`）。
 * @param payload - 任意可序列化负载
 */
export function dispatchToShell<T = unknown>(payload: T) {
  getMicroWindow().microApp?.dispatch(payload);
}

/** micro-app 元素 `dataChange` 事件的 detail 形状（内部使用）。 */
type DataChangeEvent = CustomEvent<{ data: unknown }>;

/** {@link MicroAppContainer} 的 props。 */
interface MicroAppContainerProps {
  manifest: AppManifest;
  data: ShellBridgeSnapshot;
  className?: string;
  onDataChange?: (message: MicroAppMessage | undefined) => void;
  fallback?: ReactNode;
}

/**
 * 渲染原生 `<micro-app>` 元素，挂载指定子应用并注入基座快照数据。
 * @param props.manifest - 子应用清单
 * @param props.data - 注入子应用的 {@link ShellBridgeSnapshot}
 * @param props.className - 自定义类名
 * @param props.onDataChange - 子应用数据变更回调
 * @param props.fallback - 子元素，通常作加载占位
 */
export function MicroAppContainer({
  manifest,
  data,
  className,
  onDataChange,
  fallback,
}: MicroAppContainerProps) {
  return createElement(
    'micro-app',
    {
      name: manifest.name,
      url: manifest.entry,
      baseroute: manifest.routeBase,
      'keep-router-state': manifest.keepAlive,
      data,
      iframe: false,
      class: className,
      onDataChange: (event: DataChangeEvent) => {
        onDataChange?.(event.detail.data as MicroAppMessage | undefined);
      },
    } as Record<string, unknown>,
    fallback,
  );
}
