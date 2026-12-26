'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { KeyRound, Mail, RotateCcw } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { authApi } from '@/api/authApi';
import { AuthCardShell } from '@/components/auth/AuthCardShell';
import { PasswordInput } from '@/components/auth/PasswordInput';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  AUTH_LIMITS,
  AUTH_MESSAGES,
  AUTH_MOTION,
  AUTH_TIMING,
} from '@/constants/auth';
import { ROUTES } from '@/constants/routes';
import { useToast } from '@/context/ToastContext';
import {
  ERROR_CODE,
  getErrorCode,
  getErrorMessage,
  getErrorStatus,
} from '@/lib/api-error';
import {
  type ForgotPasswordFormValues,
  forgotPasswordSchema,
  type ResetPasswordFormValues,
  resetPasswordSchema,
} from '@/lib/auth-schemas';

export function ForgotPasswordForm() {
  const router = useRouter();
  const toast = useToast();
  const prefersReducedMotion = useReducedMotion();

  const [step, setStep] = useState<'email' | 'reset'>('email');
  const [targetEmail, setTargetEmail] = useState('');
  const [serverError, setServerError] = useState<string | null>(null);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);
  const [isResending, setIsResending] = useState(false);

  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setCooldownSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownSeconds]);

  const emailForm = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const resetForm = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { otpCode: '', newPassword: '', confirmPassword: '' },
  });

  async function onSubmitEmail(values: ForgotPasswordFormValues) {
    setServerError(null);
    const normalizedEmail = values.email.trim().toLowerCase();

    try {
      await authApi.forgotPassword({ email: normalizedEmail });
      toast.showInfo(AUTH_MESSAGES.FORGOT_PASSWORD_SENT);
      setTargetEmail(normalizedEmail);
      setCooldownSeconds(AUTH_TIMING.OTP_RESEND_COOLDOWN_SECONDS);
      setStep('reset');
    } catch (error) {
      const code = getErrorCode(error);
      const status = getErrorStatus(error);
      if (code === ERROR_CODE.ACCOUNT_LOCKED) {
        setServerError(AUTH_MESSAGES.ACCOUNT_LOCKED);
      } else if (status === 429) {
        setServerError(AUTH_MESSAGES.RATE_LIMITED);
      } else {
        setServerError(getErrorMessage(error));
      }
    }
  }

  async function onSubmitReset(values: ResetPasswordFormValues) {
    setServerError(null);
    try {
      await authApi.resetPassword({
        email: targetEmail,
        otpCode: values.otpCode,
        newPassword: values.newPassword,
      });
      toast.showSuccess(AUTH_MESSAGES.RESET_PASSWORD_SUCCESS);
      router.push(ROUTES.LOGIN);
    } catch (error) {
      const code = getErrorCode(error);
      if (code === ERROR_CODE.ACCOUNT_LOCKED) {
        setServerError(AUTH_MESSAGES.ACCOUNT_LOCKED);
      } else {
        setServerError(getErrorMessage(error));
      }
    }
  }

  async function handleResendOtp() {
    if (cooldownSeconds > 0 || isResending) return;
    setServerError(null);
    setIsResending(true);
    try {
      const res = await authApi.resendOtp({
        email: targetEmail,
        purpose: 'RESET_PASSWORD',
      });
      toast.showSuccess(AUTH_MESSAGES.RESEND_OTP_SUCCESS);
      setCooldownSeconds(
        res.data?.cooldownSeconds ?? AUTH_TIMING.OTP_RESEND_COOLDOWN_SECONDS,
      );
    } catch (error) {
      setServerError(getErrorMessage(error));
    } finally {
      setIsResending(false);
    }
  }

  const isResetStep = step === 'reset';

  return (
    <AuthCardShell
      title={isResetStep ? 'Đặt lại mật khẩu' : 'Quên mật khẩu'}
      description={
        isResetStep
          ? `Nhập mã ${AUTH_LIMITS.OTP_LENGTH} số gửi tới ${targetEmail} và mật khẩu mới.`
          : 'Nhập email đã đăng ký để nhận mã OTP đặt lại mật khẩu.'
      }
      maxWidthClassName="max-w-[440px]"
      footer={
        <Link
          href={ROUTES.LOGIN}
          className="font-semibold text-primary hover:underline"
        >
          Quay lại đăng nhập
        </Link>
      }
    >
      <AnimatePresence mode="wait" initial={false}>
        {isResetStep ? (
          <motion.form
            key="reset-step"
            initial={
              prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }
            }
            animate={
              prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }
            }
            exit={{
              opacity: 0,
              transition: { duration: AUTH_MOTION.DURATION_EXIT },
            }}
            transition={{
              duration: AUTH_MOTION.DURATION_ENTER,
              ease: AUTH_MOTION.EASE_OUT_EXPO,
            }}
            onSubmit={resetForm.handleSubmit(onSubmitReset)}
            className="flex min-w-0 flex-col gap-1"
            noValidate
          >
            <AnimatePresence initial={false}>
              {serverError ? (
                <motion.div
                  key={serverError}
                  role="alert"
                  initial={
                    prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }
                  }
                  animate={
                    prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }
                  }
                  exit={{
                    opacity: 0,
                    transition: { duration: AUTH_MOTION.DURATION_EXIT },
                  }}
                  transition={{
                    duration: AUTH_MOTION.DURATION_ENTER,
                    ease: AUTH_MOTION.EASE_OUT_EXPO,
                  }}
                  className="mb-3 rounded-control border border-danger/30 bg-danger/10 px-4 py-3 text-label font-normal text-danger-strong"
                >
                  {serverError}
                </motion.div>
              ) : null}
            </AnimatePresence>

            <div className="flex min-w-0 flex-col gap-1.5">
              <Label htmlFor="reset-otpCode">Mã OTP</Label>
              <Input
                id="reset-otpCode"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={AUTH_LIMITS.OTP_LENGTH}
                placeholder="000000"
                aria-invalid={Boolean(resetForm.formState.errors.otpCode)}
                className="text-center text-title font-semibold tracking-[0.4em] tabular-nums"
                {...resetForm.register('otpCode', {
                  onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
                    const digitsOnly = event.target.value
                      .replace(/\D/g, '')
                      .slice(0, AUTH_LIMITS.OTP_LENGTH);
                    resetForm.setValue('otpCode', digitsOnly, {
                      shouldValidate: true,
                    });
                  },
                })}
              />
              <p
                aria-live="polite"
                className="min-h-5 text-[0.8125rem] leading-5 font-normal text-danger-strong"
              >
                {resetForm.formState.errors.otpCode?.message ?? ''}
              </p>
            </div>

            <div className="flex min-w-0 flex-col gap-1.5">
              <Label htmlFor="reset-newPassword">Mật khẩu mới</Label>
              <PasswordInput
                id="reset-newPassword"
                autoComplete="new-password"
                placeholder="Ít nhất 8 ký tự (hoa, thường, số)"
                aria-invalid={Boolean(resetForm.formState.errors.newPassword)}
                {...resetForm.register('newPassword')}
              />
              <p
                aria-live="polite"
                className="min-h-5 text-[0.8125rem] leading-5 font-normal text-danger-strong"
              >
                {resetForm.formState.errors.newPassword?.message ?? ''}
              </p>
            </div>

            <div className="flex min-w-0 flex-col gap-1.5">
              <Label htmlFor="reset-confirmPassword">
                Xác nhận mật khẩu mới
              </Label>
              <PasswordInput
                id="reset-confirmPassword"
                autoComplete="new-password"
                placeholder="Nhập lại mật khẩu mới"
                aria-invalid={Boolean(
                  resetForm.formState.errors.confirmPassword,
                )}
                {...resetForm.register('confirmPassword')}
              />
              <p
                aria-live="polite"
                className="min-h-5 text-[0.8125rem] leading-5 font-normal text-danger-strong"
              >
                {resetForm.formState.errors.confirmPassword?.message ?? ''}
              </p>
            </div>

            <div className="mt-2 flex flex-col gap-2.5">
              <Button
                type="submit"
                isLoading={resetForm.formState.isSubmitting}
                className="w-full"
              >
                <KeyRound aria-hidden strokeWidth={1.5} />
                Đặt lại mật khẩu
              </Button>

              <Button
                type="button"
                variant="secondary"
                isLoading={isResending}
                disabled={cooldownSeconds > 0 || isResending}
                onClick={handleResendOtp}
                className="w-full tabular-nums"
              >
                <RotateCcw aria-hidden strokeWidth={1.5} />
                {cooldownSeconds > 0
                  ? `Gửi lại OTP (${cooldownSeconds}s)`
                  : 'Gửi lại OTP'}
              </Button>
            </div>
          </motion.form>
        ) : (
          <motion.form
            key="email-step"
            initial={
              prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }
            }
            animate={
              prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }
            }
            exit={{
              opacity: 0,
              transition: { duration: AUTH_MOTION.DURATION_EXIT },
            }}
            transition={{
              duration: AUTH_MOTION.DURATION_ENTER,
              ease: AUTH_MOTION.EASE_OUT_EXPO,
            }}
            onSubmit={emailForm.handleSubmit(onSubmitEmail)}
            className="flex min-w-0 flex-col gap-1"
            noValidate
          >
            <AnimatePresence initial={false}>
              {serverError ? (
                <motion.div
                  key={serverError}
                  role="alert"
                  initial={
                    prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }
                  }
                  animate={
                    prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }
                  }
                  exit={{
                    opacity: 0,
                    transition: { duration: AUTH_MOTION.DURATION_EXIT },
                  }}
                  transition={{
                    duration: AUTH_MOTION.DURATION_ENTER,
                    ease: AUTH_MOTION.EASE_OUT_EXPO,
                  }}
                  className="mb-3 rounded-control border border-danger/30 bg-danger/10 px-4 py-3 text-label font-normal text-danger-strong"
                >
                  {serverError}
                </motion.div>
              ) : null}
            </AnimatePresence>

            <div className="flex min-w-0 flex-col gap-1.5">
              <Label htmlFor="forgot-email">Email</Label>
              <Input
                id="forgot-email"
                type="email"
                autoComplete="email"
                placeholder="nguyen.an@example.com"
                aria-invalid={Boolean(emailForm.formState.errors.email)}
                {...emailForm.register('email')}
              />
              <p
                aria-live="polite"
                className="min-h-5 text-[0.8125rem] leading-5 font-normal text-danger-strong"
              >
                {emailForm.formState.errors.email?.message ?? ''}
              </p>
            </div>

            <Button
              type="submit"
              isLoading={emailForm.formState.isSubmitting}
              className="mt-2 w-full"
            >
              <Mail aria-hidden strokeWidth={1.5} />
              Gửi mã OTP
            </Button>
          </motion.form>
        )}
      </AnimatePresence>
    </AuthCardShell>
  );
}
