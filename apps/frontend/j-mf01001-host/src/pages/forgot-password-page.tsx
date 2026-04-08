/**
 * @file 找回密码页面组件。提供识别账号、校验验证码与重置密码流程。
 */
import { useEffect, useMemo, useState } from 'react';

import type { FormProps } from 'antd';
import {
  Alert,
  Button,
  Form,
  Input,
  Result,
  Space,
  Steps,
  Typography,
  message,
} from 'antd';
import { LockOutlined, MailOutlined, UserOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router-dom';

import { AuthLayout } from '@/components/auth/auth-layout';
import {
  getDemoAuthHint,
  resetPassword,
  resolveAuthErrorCode,
  sendPasswordResetCode,
  verifyPasswordResetCode,
} from '@/services/auth-service';

/** 发送重置码所需的账号数据结构。 */
interface IdentifyValues {
  account: string;
}

/** 重置密码表单的数据结构。 */
interface ResetValues {
  password: string;
  confirmPassword: string;
}

/**
 * 找回密码页。
 * @returns 渲染后的找回密码页面 UI。
 */
export function ForgotPasswordPage() {
  const { t } = useTranslation(['auth']);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [identifyForm] = Form.useForm<IdentifyValues>();
  const [resetForm] = Form.useForm<ResetValues>();
  const [messageApi, messageContextHolder] = message.useMessage();
  const demoHint = useMemo(() => getDemoAuthHint(), []);

  const [step, setStep] = useState(0);
  const [account, setAccount] = useState(
    searchParams.get('account') ?? demoHint.account,
  );
  const [code, setCode] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [deliveryHint, setDeliveryHint] = useState('');

  useEffect(() => {
    identifyForm.setFieldValue('account', account);
  }, [account, identifyForm]);

  useEffect(() => {
    if (cooldown <= 0) {
      return;
    }

    const timer = window.setTimeout(() => {
      setCooldown((currentValue) => currentValue - 1);
    }, 1000);

    return () => {
      window.clearTimeout(timer);
    };
  }, [cooldown]);

  const handleSendCode: FormProps<IdentifyValues>['onFinish'] = async (
    values,
  ) => {
    setSending(true);

    try {
      const result = await sendPasswordResetCode(values.account.trim());
      setAccount(result.account);
      setDeliveryHint(result.maskedDestination);
      setCooldown(result.cooldownSeconds);
      setCode('');
      setStep(1);
      messageApi.success(t('auth:codeSent'));
    } catch (error) {
      messageApi.error(t(`auth:${resolveAuthErrorCode(error)}`));
    } finally {
      setSending(false);
    }
  };

  async function handleVerifyCode() {
    if (code.length !== 6) {
      messageApi.error(t('auth:codeInvalid'));
      return;
    }

    setVerifying(true);

    try {
      await verifyPasswordResetCode(account, code);
      setStep(2);
    } catch (error) {
      messageApi.error(t(`auth:${resolveAuthErrorCode(error)}`));
    } finally {
      setVerifying(false);
    }
  }

  const handleResetPassword: FormProps<ResetValues>['onFinish'] = async (
    values,
  ) => {
    setResetting(true);

    try {
      await resetPassword({
        account,
        code,
        password: values.password,
      });
      setStep(3);
      messageApi.success(t('auth:passwordResetSuccess'));
    } catch (error) {
      messageApi.error(t(`auth:${resolveAuthErrorCode(error)}`));
    } finally {
      setResetting(false);
    }
  };

  return (
    <AuthLayout title={t('auth:resetTitle')} subtitle={t('auth:resetSubtitle')}>
      {messageContextHolder}

      <Space orientation="vertical" size={20} className="auth-form-stack">
        <Steps
          current={Math.min(step, 2)}
          size="small"
          className="auth-reset-steps"
          items={[
            { title: t('auth:stepIdentify') },
            { title: t('auth:stepVerify') },
            { title: t('auth:stepReset') },
          ]}
        />

        {step === 0 ? (
          <Form<IdentifyValues>
            form={identifyForm}
            layout="vertical"
            requiredMark={false}
            initialValues={{ account }}
            onFinish={handleSendCode}
          >
            <Form.Item
              name="account"
              label={t('auth:accountLabel')}
              rules={[{ required: true, message: t('auth:accountRequired') }]}
            >
              <Input
                size="large"
                prefix={<UserOutlined />}
                placeholder={t('auth:accountPlaceholder')}
                autoComplete="username"
              />
            </Form.Item>

            <Button
              type="primary"
              size="large"
              htmlType="submit"
              block
              loading={sending}
            >
              {t('auth:sendCode')}
            </Button>
          </Form>
        ) : null}

        {step === 1 ? (
          <Space orientation="vertical" size={16} className="auth-reset-block">
            <Alert
              showIcon
              type="success"
              title={`${t('auth:codeLabel')} · ${deliveryHint}`}
            />

            <div>
              <Typography.Text strong>{t('auth:codeLabel')}</Typography.Text>
              <Input.OTP
                length={6}
                size="large"
                value={code}
                autoComplete="one-time-code"
                className="auth-otp-input"
                onChange={(value) => {
                  setCode(value);
                }}
              />
            </div>

            <Space size={12} wrap>
              <Button onClick={() => setStep(0)}>{t('auth:back')}</Button>
              <Button
                type="primary"
                loading={verifying}
                onClick={() => {
                  void handleVerifyCode();
                }}
              >
                {t('auth:verifyCode')}
              </Button>
              <Button
                type="link"
                className="auth-link-button"
                disabled={cooldown > 0 || sending}
                icon={<MailOutlined />}
                onClick={() => {
                  void handleSendCode({
                    account,
                  });
                }}
              >
                {cooldown > 0
                  ? t('auth:resendCountdown', { count: cooldown })
                  : t('auth:resendCode')}
              </Button>
            </Space>
          </Space>
        ) : null}

        {step === 2 ? (
          <Form<ResetValues>
            form={resetForm}
            layout="vertical"
            requiredMark={false}
            onFinish={handleResetPassword}
          >
            <Form.Item
              name="password"
              label={t('auth:passwordLabel')}
              rules={[
                { required: true, message: t('auth:passwordRequired') },
                { min: 8, message: t('auth:passwordMinLength') },
              ]}
            >
              <Input.Password
                size="large"
                prefix={<LockOutlined />}
                placeholder={t('auth:passwordPlaceholder')}
                autoComplete="new-password"
              />
            </Form.Item>

            <Form.Item
              name="confirmPassword"
              label={t('auth:passwordConfirmLabel')}
              dependencies={['password']}
              rules={[
                { required: true, message: t('auth:passwordRequired') },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue('password') === value) {
                      return Promise.resolve();
                    }

                    return Promise.reject(
                      new Error(t('auth:passwordMismatch')),
                    );
                  },
                }),
              ]}
            >
              <Input.Password
                size="large"
                prefix={<LockOutlined />}
                placeholder={t('auth:passwordConfirmPlaceholder')}
                autoComplete="new-password"
              />
            </Form.Item>

            <Space size={12} wrap className="auth-reset-actions">
              <Button onClick={() => setStep(1)}>{t('auth:back')}</Button>
              <Button type="primary" htmlType="submit" loading={resetting}>
                {t('auth:resetSubmit')}
              </Button>
            </Space>
          </Form>
        ) : null}

        {step === 3 ? (
          <Result
            status="success"
            title={t('auth:resetSuccessTitle')}
            subTitle={t('auth:resetSuccessSubtitle')}
            extra={[
              <Button
                key="login"
                type="primary"
                onClick={() => {
                  navigate(`/login?account=${encodeURIComponent(account)}`, {
                    replace: true,
                  });
                }}
              >
                {t('auth:backToLogin')}
              </Button>,
            ]}
          />
        ) : null}
      </Space>
    </AuthLayout>
  );
}
