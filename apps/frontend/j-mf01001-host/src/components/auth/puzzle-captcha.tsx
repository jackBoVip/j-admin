/**
 * @file 拼图验证码组件。用于滑块校验并在成功后触发回调。
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { CheckCircleFilled, ReloadOutlined } from '@ant-design/icons';
import { Alert, Button, Slider, Space, Typography } from 'antd';
import { useTranslation } from 'react-i18next';

import type { CaptchaChallenge } from '@j-admin/contracts';

import {
  requestCaptchaChallenge,
  verifyCaptchaChallenge,
} from '@/services/auth-service';

/** 默认拼图画布宽度（未返回挑战时的兜底值）。 */
const defaultChallengeWidth = 320;
/** 默认拼图块大小（未返回挑战时的兜底值）。 */
const defaultPieceSize = 54;

/** 拼图验证码组件的属性。 */
interface PuzzleCaptchaProps {
  loading?: boolean;
  onVerified: (challengeId: string) => void | Promise<void>;
}

function createDecorations(seed: number, width: number, height: number) {
  let current = seed;

  return Array.from({ length: 7 }, (_, index) => {
    current = (current * 9301 + 49297) % 233280;
    const ratioX = current / 233280;
    current = (current * 9301 + 49297) % 233280;
    const ratioY = current / 233280;
    current = (current * 9301 + 49297) % 233280;
    const ratioSize = current / 233280;

    return {
      key: `shape-${index}`,
      x: 18 + ratioX * (width - 64),
      y: 14 + ratioY * (height - 64),
      size: 16 + ratioSize * 42,
      opacity: 0.12 + (index % 3) * 0.05,
      rotate: ratioX * 32 - 16,
    };
  });
}

function PuzzlePiece({
  x,
  y,
  size,
  variant = 'piece',
  active = false,
}: {
  x: number;
  y: number;
  size: number;
  variant?: 'piece' | 'slot';
  active?: boolean;
}) {
  const knob = size * 0.16;
  const radius = size * 0.18;

  return (
    <g
      transform={`translate(${x}, ${y})`}
      className={`auth-captcha-piece auth-captcha-piece-${variant}${
        active ? ' auth-captcha-piece-active' : ''
      }`}
    >
      <rect x={0} y={0} width={size} height={size} rx={radius} />
      <circle cx={size * 0.5} cy={0} r={knob} />
      <circle cx={size} cy={size * 0.5} r={knob} />
    </g>
  );
}

/**
 * 拼图验证码组件。
 * @param loading - 外部加载状态；为真时会禁用交互并显示对应提示。
 * @param onVerified - 验证通过后的回调，参数为 `challengeId`。
 * @returns 渲染后的验证码 UI。
 */
export function PuzzleCaptcha({
  loading = false,
  onVerified,
}: PuzzleCaptchaProps) {
  const { t } = useTranslation(['auth']);
  const reloadTimeoutRef = useRef<number | undefined>(undefined);
  const [challenge, setChallenge] = useState<CaptchaChallenge>();
  const [sliderValue, setSliderValue] = useState(0);
  const [status, setStatus] = useState<
    'idle' | 'success' | 'error' | 'load-error' | 'verify-error'
  >('idle');
  const [busy, setBusy] = useState(false);

  const decorations = useMemo(
    () =>
      challenge
        ? createDecorations(challenge.seed, challenge.width, challenge.height)
        : [],
    [challenge],
  );

  const loadChallenge = useCallback(async () => {
    if (reloadTimeoutRef.current) {
      window.clearTimeout(reloadTimeoutRef.current);
    }

    setBusy(true);

    try {
      const nextChallenge = await requestCaptchaChallenge();

      setChallenge(nextChallenge);
      setSliderValue(0);
      setStatus('idle');
    } catch {
      setChallenge(undefined);
      setSliderValue(0);
      setStatus('load-error');
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    void loadChallenge();

    return () => {
      if (reloadTimeoutRef.current) {
        window.clearTimeout(reloadTimeoutRef.current);
      }
    };
  }, [loadChallenge]);

  async function handleVerificationComplete(value: number) {
    if (!challenge || busy || loading || status === 'success') {
      return;
    }

    setBusy(true);

    try {
      const result = await verifyCaptchaChallenge(challenge.id, value);

      if (result.verified) {
        setSliderValue(result.challenge.targetX);
        setStatus('success');
        await onVerified(result.challenge.id);
        return;
      }

      setStatus('error');
      setSliderValue(value);
      reloadTimeoutRef.current = window.setTimeout(() => {
        void loadChallenge();
      }, 720);
    } catch {
      setStatus('verify-error');
    } finally {
      setBusy(false);
    }
  }

  const alertType = loading
    ? 'info'
    : status === 'success'
      ? 'success'
      : status === 'error' ||
          status === 'load-error' ||
          status === 'verify-error'
        ? 'error'
        : 'info';
  const alertMessage = loading
    ? t('auth:captchaVerifying')
    : status === 'success'
      ? t('auth:captchaSuccess')
      : status === 'error'
        ? t('auth:captchaFailed')
        : status === 'load-error'
          ? t('auth:captchaLoadFailed')
          : status === 'verify-error'
            ? t('auth:requestFailed')
            : t('auth:captchaPending');
  const sliderVisualState =
    loading || busy
      ? 'busy'
      : status === 'success'
        ? 'success'
        : status === 'error' ||
            status === 'load-error' ||
            status === 'verify-error'
          ? 'error'
          : 'idle';

  return (
    <div className="auth-captcha">
      <div className="auth-captcha-header">
        <Space size={8}>
          <Typography.Text strong>{t('auth:captchaTitle')}</Typography.Text>
          {status === 'success' ? (
            <CheckCircleFilled className="auth-captcha-success-icon" />
          ) : null}
        </Space>
        <Button
          type="text"
          size="small"
          icon={<ReloadOutlined />}
          className="auth-captcha-refresh-button"
          aria-label={t('auth:captchaRefresh')}
          disabled={busy || loading}
          onClick={() => {
            void loadChallenge();
          }}
        />
      </div>

      <Typography.Text type="secondary" className="auth-captcha-instruction">
        {t('auth:captchaInstruction')}
      </Typography.Text>

      <div className="auth-captcha-stage">
        {challenge ? (
          <svg
            viewBox={`0 0 ${challenge.width} ${challenge.height}`}
            className="auth-captcha-artwork"
            role="presentation"
          >
            <defs>
              <linearGradient
                id={`auth-captcha-gradient-${challenge.id}`}
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop
                  offset="0%"
                  stopColor="var(--color-primary)"
                  stopOpacity="0.24"
                />
                <stop
                  offset="55%"
                  stopColor="var(--surface-bg)"
                  stopOpacity="0.9"
                />
                <stop
                  offset="100%"
                  stopColor="var(--color-primary)"
                  stopOpacity="0.08"
                />
              </linearGradient>
            </defs>

            <rect
              x={0}
              y={0}
              width={challenge.width}
              height={challenge.height}
              rx={24}
              className="auth-captcha-surface"
            />

            {decorations.map((shape) => (
              <g
                key={shape.key}
                transform={`translate(${shape.x}, ${shape.y}) rotate(${shape.rotate})`}
              >
                <rect
                  width={shape.size}
                  height={shape.size}
                  rx={shape.size * 0.3}
                  fill={`url(#auth-captcha-gradient-${challenge.id})`}
                  opacity={shape.opacity}
                />
              </g>
            ))}

            <PuzzlePiece
              x={challenge.targetX}
              y={challenge.pieceY}
              size={challenge.pieceSize}
              variant="slot"
            />

            <PuzzlePiece
              x={sliderValue}
              y={challenge.pieceY}
              size={challenge.pieceSize}
              active={status === 'success'}
            />
          </svg>
        ) : (
          <div className="auth-captcha-stage-empty">
            <Typography.Text type="secondary">
              {t('auth:captchaLoadFailed')}
            </Typography.Text>
          </div>
        )}
      </div>

      <Slider
        min={0}
        max={
          challenge
            ? challenge.width - challenge.pieceSize
            : defaultChallengeWidth - defaultPieceSize
        }
        value={sliderValue}
        tooltip={{ open: false }}
        className={`auth-captcha-slider auth-captcha-slider-${sliderVisualState}`}
        disabled={!challenge || busy || loading || status === 'success'}
        onChange={(value) => {
          if (typeof value === 'number') {
            setSliderValue(value);
          }
        }}
        onChangeComplete={(value) => {
          if (typeof value === 'number') {
            void handleVerificationComplete(value);
          }
        }}
      />

      <Alert
        showIcon
        type={alertType}
        title={alertMessage}
        className="auth-captcha-alert"
      />
    </div>
  );
}
