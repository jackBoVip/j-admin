/**
 * @file 登录页面组件。支持密码登录与第三方扫码登录。
 */
import { useEffect, useMemo, useState, type ReactNode } from 'react';

import type { FormProps } from 'antd';
import {
  Alert,
  Button,
  Checkbox,
  Divider,
  Form,
  Input,
  Modal,
  QRCode,
  Space,
  Tooltip,
  Typography,
  message,
} from 'antd';
import {
  DingdingOutlined,
  LockOutlined,
  MessageOutlined,
  QrcodeOutlined,
  UserOutlined,
  WechatOutlined,
} from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router-dom';

import type { AuthProvider } from '@j-admin/contracts';
import { useShellStore as useStore } from '@j-admin/store';

import { AuthLayout } from '@/components/auth/auth-layout';
import { PuzzleCaptcha } from '@/components/auth/puzzle-captcha';
import {
  beginProviderLogin,
  completeProviderLogin,
  getDemoAuthHint,
  loginWithPassword,
  resolveAuthErrorCode,
} from '@/services/auth-service';
import { normalizeRedirectTarget } from '@/utils/auth-routing';

/** 第三方登录提供方的集合（不包含密码登录）。 */
type ThirdPartyProvider = Exclude<AuthProvider, 'password'>;

/** 登录表单的值结构。 */
interface LoginFormValues {
  account: string;
  password: string;
  remember: boolean;
}

/** 通过验证码后待提交的登录值结构。 */
interface PendingLoginValues extends LoginFormValues {
  account: string;
}

/** 第三方登录方式对应的图标映射。 */
const providerIconMap = {
  wechat: <WechatOutlined />,
  dingtalk: <DingdingOutlined />,
  feishu: <MessageOutlined />,
} satisfies Record<ThirdPartyProvider, ReactNode>;

/**
 * 登录页。
 * @returns 渲染后的登录页面 UI。
 */
export function LoginPage() {
  const { t } = useTranslation(['auth']);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [form] = Form.useForm<LoginFormValues>();
  const [messageApi, messageContextHolder] = message.useMessage();
  const rememberMe = useStore((state) => state.rememberMe);
  const rememberedAccount = useStore((state) => state.rememberedAccount);
  const login = useStore((state) => state.login);
  const setRememberMe = useStore((state) => state.setRememberMe);
  const setRememberedAccount = useStore((state) => state.setRememberedAccount);

  const [submitting, setSubmitting] = useState(false);
  const [captchaModalOpen, setCaptchaModalOpen] = useState(false);
  const [pendingLoginValues, setPendingLoginValues] =
    useState<PendingLoginValues>();
  const [verifyingLogin, setVerifyingLogin] = useState(false);
  const [providerModal, setProviderModal] = useState<{
    provider: ThirdPartyProvider;
    qrValue: string;
  }>();
  const [providerLoading, setProviderLoading] = useState(false);
  const demoAuthHint = useMemo(() => getDemoAuthHint(), []);
  const redirectTarget = normalizeRedirectTarget(searchParams.get('redirect'));
  const redirected = redirectTarget !== '/dashboard';
  const prefilledAccount =
    searchParams.get('account') ??
    (rememberMe ? rememberedAccount : demoAuthHint.account);
  const prefilledPassword = demoAuthHint.password;

  useEffect(() => {
    form.setFieldsValue({
      account: prefilledAccount,
      password: prefilledPassword,
      remember: rememberMe,
    });
  }, [form, prefilledAccount, prefilledPassword, rememberMe]);

  const handleFinish: FormProps<LoginFormValues>['onFinish'] = async (
    values,
  ) => {
    if (captchaModalOpen || verifyingLogin) {
      return;
    }

    setPendingLoginValues({
      account: values.account.trim(),
      password: values.password,
      remember: values.remember,
    });
    setCaptchaModalOpen(true);
  };

  async function handleOpenProvider(provider: ThirdPartyProvider) {
    setProviderLoading(true);

    try {
      const ticket = await beginProviderLogin(provider);
      setProviderModal({
        provider,
        qrValue: ticket.qrValue,
      });
    } finally {
      setProviderLoading(false);
    }
  }

  async function handleProviderLogin() {
    if (!providerModal) {
      return;
    }

    setProviderLoading(true);

    try {
      const result = await completeProviderLogin(providerModal.provider);
      login(result);
      messageApi.success(t('auth:loginSuccess'));
      setProviderModal(undefined);
      navigate(redirectTarget, { replace: true });
    } finally {
      setProviderLoading(false);
    }
  }

  function handleCloseCaptchaModal() {
    if (verifyingLogin) {
      return;
    }

    setCaptchaModalOpen(false);
    setPendingLoginValues(undefined);
  }

  async function handleCaptchaVerified(challengeId: string) {
    if (!pendingLoginValues || submitting) {
      return;
    }

    setSubmitting(true);
    setVerifyingLogin(true);

    try {
      const result = await loginWithPassword({
        account: pendingLoginValues.account,
        password: pendingLoginValues.password,
        provider: 'password',
        captchaId: challengeId,
      });

      setRememberMe(pendingLoginValues.remember);
      setRememberedAccount(
        pendingLoginValues.remember ? pendingLoginValues.account : '',
      );
      login(result);
      setCaptchaModalOpen(false);
      setPendingLoginValues(undefined);
      messageApi.success(t('auth:loginSuccess'));
      navigate(redirectTarget, { replace: true });
    } catch (error) {
      setCaptchaModalOpen(false);
      setPendingLoginValues(undefined);
      messageApi.error(t(`auth:${resolveAuthErrorCode(error)}`));
    } finally {
      setVerifyingLogin(false);
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout title={t('auth:loginTitle')} subtitle={t('auth:loginSubtitle')}>
      {messageContextHolder}

      <Space orientation="vertical" size={16} className="auth-form-stack">
        {redirected ? (
          <Alert
            showIcon
            type="warning"
            className="auth-redirect-alert"
            title={t('auth:redirectHint')}
          />
        ) : null}

        <Form<LoginFormValues>
          form={form}
          layout="vertical"
          requiredMark={false}
          initialValues={{
            account: prefilledAccount,
            password: prefilledPassword,
            remember: rememberMe,
          }}
          onFinish={handleFinish}
        >
          <Form.Item
            name="account"
            rules={[{ required: true, message: t('auth:accountRequired') }]}
          >
            <Input
              size="large"
              prefix={<UserOutlined />}
              placeholder={t('auth:accountPlaceholder')}
              autoComplete="username"
            />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[
              { required: true, message: t('auth:passwordRequired') },
              { min: 8, message: t('auth:passwordMinLength') },
            ]}
          >
            <Input.Password
              size="large"
              prefix={<LockOutlined />}
              placeholder={t('auth:passwordPlaceholder')}
              autoComplete="current-password"
            />
          </Form.Item>

          <div className="auth-form-meta">
            <Form.Item name="remember" valuePropName="checked" noStyle>
              <Checkbox>{t('auth:rememberMe')}</Checkbox>
            </Form.Item>

            <Button
              type="link"
              className="auth-link-button"
              onClick={() => {
                navigate('/forgot-password');
              }}
            >
              {t('auth:forgotPassword')}
            </Button>
          </div>

          <Form.Item className="auth-submit-item">
            <Button
              type="primary"
              size="large"
              htmlType="submit"
              block
              loading={submitting}
            >
              {t('auth:submit')}
            </Button>
          </Form.Item>
        </Form>

        <Divider className="auth-divider">{t('auth:otherMethods')}</Divider>

        <div className="auth-provider-strip">
          {(['wechat', 'dingtalk', 'feishu'] as ThirdPartyProvider[]).map(
            (provider) => (
              <Tooltip
                key={provider}
                title={t(
                  `auth:provider${provider.charAt(0).toUpperCase()}${provider.slice(1)}`,
                )}
              >
                <Button
                  size="large"
                  shape="circle"
                  icon={providerIconMap[provider]}
                  className="auth-provider-icon-button"
                  onClick={() => {
                    void handleOpenProvider(provider);
                  }}
                />
              </Tooltip>
            ),
          )}
        </div>
      </Space>

      <Modal
        open={captchaModalOpen}
        centered
        footer={null}
        width={520}
        destroyOnHidden
        mask={{ closable: false }}
        keyboard={!verifyingLogin}
        closable={!verifyingLogin}
        className="auth-captcha-modal"
        onCancel={handleCloseCaptchaModal}
      >
        {captchaModalOpen ? (
          <PuzzleCaptcha
            loading={verifyingLogin}
            onVerified={(challengeId) => {
              void handleCaptchaVerified(challengeId);
            }}
          />
        ) : null}
      </Modal>

      <Modal
        open={Boolean(providerModal)}
        centered
        destroyOnHidden
        width={420}
        title={
          <Space>
            {providerModal ? (
              providerIconMap[providerModal.provider]
            ) : (
              <QrcodeOutlined />
            )}
            <span>{t('auth:providerQrTitle')}</span>
          </Space>
        }
        okText={t('auth:simulateScanSuccess')}
        cancelText={t('auth:switchMethod')}
        confirmLoading={providerLoading}
        onOk={() => {
          void handleProviderLogin();
        }}
        onCancel={() => {
          setProviderModal(undefined);
        }}
      >
        <Space orientation="vertical" size={16} className="auth-provider-modal">
          <Typography.Paragraph type="secondary" className="auth-provider-copy">
            {t('auth:providerQrDescription')}
          </Typography.Paragraph>

          <div className="auth-provider-qr-shell">
            <QRCode
              value={providerModal?.qrValue ?? 'j-admin://auth/provider-demo'}
              size={188}
              bordered={false}
            />
          </div>

          <Alert showIcon type="info" title={t('auth:providerQrHint')} />
        </Space>
      </Modal>
    </AuthLayout>
  );
}
