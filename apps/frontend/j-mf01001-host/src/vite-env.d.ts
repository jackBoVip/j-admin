/// <reference types="vite/client" />

/**
 * @file Vite 环境变量类型声明。
 */

/** Vite 注入到 `import.meta.env` 的环境变量类型。 */
interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_AUTH_CAPTCHA_CHALLENGE_PATH?: string;
  readonly VITE_AUTH_CAPTCHA_VERIFY_PATH?: string;
  readonly VITE_AUTH_LOGIN_PATH?: string;
  readonly VITE_AUTH_REFRESH_PATH?: string;
  readonly VITE_AUTH_LOGOUT_PATH?: string;
  readonly VITE_AUTH_CURRENT_USER_PATH?: string;
  readonly VITE_AUTH_PASSWORD_RESET_CODE_PATH?: string;
  readonly VITE_AUTH_PASSWORD_RESET_VERIFY_PATH?: string;
  readonly VITE_AUTH_PASSWORD_RESET_CONFIRM_PATH?: string;
  readonly VITE_IAM_MENUS_TREE_PATH?: string;
  readonly VITE_MF03110_USER_CENTER_ENTRY?: string;
  readonly VITE_MF04110_ORDER_CENTER_ENTRY?: string;
  readonly VITE_MF01110_SYSTEM_ADMIN_ENTRY?: string;
}

/** `import.meta` 对象的类型声明。 */
interface ImportMeta {
  readonly env: ImportMetaEnv;
}
