/**
 * @file 通用工具函数（环境判断、断言、类型安全的对象遍历、路径标题等）。
 * @packageDocumentation
 */

/**
 * 判断当前是否在浏览器环境（存在 `window`）。
 * @returns 在浏览器中为 `true`，在 Node/SSR 等环境为 `false`
 */
export function isBrowser() {
  return typeof window !== 'undefined';
}

/**
 * 断言条件为真，否则抛出带指定消息的 `Error`。
 * @param condition - 待断言的值
 * @param message - 失败时错误信息
 * @returns 无返回值；仅在断言失败时抛错
 */
export function invariant(
  condition: unknown,
  message: string,
): asserts condition {
  if (!condition) {
    throw new Error(message);
  }
}

/**
 * 对对象调用 `Object.entries` 并保留键值类型（比原生 entries 更利于类型推断）。
 * @param value - 普通对象
 * @returns `[键, 值]` 元组数组
 */
export function typedEntries<T extends Record<string, unknown>>(value: T) {
  return Object.entries(value) as Array<[keyof T, T[keyof T]]>;
}

/**
 * 从 URL 路径生成简短标题：取最后一段，将连字符转为空格并首字母大写。
 * @param path - 路由路径，如 `/apps/user/order-detail`
 * @returns 可读标题；无有效段时返回 `'Overview'`
 */
export function titleFromPath(path: string) {
  return (
    path
      .split('/')
      .filter(Boolean)
      .slice(-1)[0]
      ?.replace(/-/g, ' ')
      .replace(/\b\w/g, (segment) => segment.toUpperCase()) ?? 'Overview'
  );
}
