# j-mf01110-system-admin

## 作用

系统域示例子应用，用于承载：

- 平台设置占位页面
- 插件、主题、语言扩展点说明
- 系统事件向基座回传

## 关键文件

- `src/app.tsx`
  - 设置页、扩展点页和系统事件示例
- `src/main.tsx`
  - 系统域语言资源注册
- `src/styles.css`
  - 子应用视觉样式

## 开发命令

```bash
pnpm --filter j-mf01110-system-admin dev
pnpm --filter j-mf01110-system-admin build
```
