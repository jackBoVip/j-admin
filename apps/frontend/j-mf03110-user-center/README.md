# j-mf03110-user-center

## 作用

用户域示例子应用，用于验证：

- 独立运行与嵌入运行双模式
- 基座主题、语言、权限同步
- 子应用向基座发送消息

## 关键文件

- `src/app.tsx`
  - 用户工作台页面与消息回传
- `src/main.tsx`
  - 子应用 i18n 初始化
- `src/styles.css`
  - 子应用视觉样式

## 开发命令

```bash
pnpm --filter j-mf03110-user-center dev
pnpm --filter j-mf03110-user-center build
```
