# j-mf04110-order-center

## 作用

订单域示例子应用，用于验证：

- 子应用内部路由切换
- 订单概览与履约状态占位页面
- 向基座回传订单状态消息

## 关键文件

- `src/app.tsx`
  - 订单概览和详情页面
- `src/main.tsx`
  - 订单域语言资源注册
- `src/styles.css`
  - 子应用视觉样式

## 开发命令

```bash
pnpm --filter j-mf04110-order-center dev
pnpm --filter j-mf04110-order-center build
```
