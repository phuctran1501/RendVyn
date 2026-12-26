'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, LogIn } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { AuthCardShell } from '@/components/auth/AuthCardShell';
import { PasswordInput } from '@/components/auth/PasswordInput';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  AUTH_MESSAGES,
  AUTH_MOTION,
  buildVerifyEmailUrl,
} from '@/constants/auth';
import { ROUTES } from '@/constants/routes';
import { useAuth } from '@/context/AuthContext';
import {
  ERROR_CODE,
  getErrorCode,
  getErrorMessage,
  getErrorStatus,
} from '@/lib/api-error';
import { type LoginFormValues, loginSchema } from '@/lib/auth-schemas';
import { getPostLoginPath } from '@/utils/redirect';

export function LoginForm() {
  const router = useRouter();
  const { login } = useAuth();
  const prefersReducedMotion = useReducedMotion();
  const [serverError, setServerError] = useState<string | null>(null);
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  async function onSubmit(values: LoginFormValues) {
    setServerError(null);
    setUnverifiedEmail(null);

    try {
      const user = await login({
        email: values.email.trim().toLowerCase(),
        password: values.password,
      });
      router.replace(getPostLoginPath(user));
    } catch (error) {
      const code = getErrorCode(error);
      const status = getErrorStatus(error);

      if (code === ERROR_CODE.ACCOUNT_LOCKED) {
        setServerError(AUTH_MESSAGES.ACCOUNT_LOCKED);
        return;
      }
      if (code === ERROR_CODE.EMAIL_NOT_VERIFIED) {
        setUnverifiedEmail(values.email.trim().toLowerCase());
        setServerError(getErrorMessage(error));
        return;
      }
      if (status === 429) {
        setServerError(AUTH_MESSAGES.RATE_LIMITED);
        return;
      }
      setServerError(getErrorMessage(error));
    }
  }

  return (
    <AuthCardShell
      title="Đăng nhập"
      description="Đăng nhập để mua sắm và thiết kế không gian 3D cùng RendVyn."
      maxWidthClassName="max-w-[420px]"
      footer={
        <span>
          Chưa có tài khoản?{' '}
          <Link
            href={ROUTES.REGISTER}
            className="font-semibold text-primary hover:underline"
          >
            Đăng ký
          </Link>
        </span>
      }
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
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
              className="mb-3 flex flex-col gap-2 rounded-control border border-danger/30 bg-danger/10 px-4 py-3 text-label font-normal text-danger-strong"
            >
              <span>{serverError}</span>
              {unverifiedEmail ? (
                <Link
                  href={buildVerifyEmailUrl(unverifiedEmail)}
                  className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
                >
                  Xác minh email ngay
                  <ArrowRight aria-hidden strokeWidth={1.5} className="size-4" />
                </Link>
              ) : null}
            </motion.div>
          ) : null}
        </AnimatePresence>

        <div className="flex min-w-0 flex-col gap-1.5">
          <Label htmlFor="login-email">Email</Label>
          <Input
            id="login-email"
            type="email"
            autoComplete="email"
            placeholder="nguyen.an@example.com"
            aria-invalid={Boolean(errors.email)}
            {...register('email')}
          />
          <p
            aria-live="polite"
            className="min-h-5 text-[0.8125rem] leading-5 font-normal text-danger-strong"
          >
            {errors.email?.message ?? ''}
          </p>
        </div>

        <div className="flex min-w-0 flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="login-password">Mật khẩu</Label>
            <Link
              href={ROUTES.FORGOT_PASSWORD}
              className="text-label font-medium text-primary hover:underline"
            >
              Quên mật khẩu?
            </Link>
          </div>
          <PasswordInput
            id="login-password"
            autoComplete="current-password"
            placeholder="Nhập mật khẩu"
            aria-invalid={Boolean(errors.password)}
            {...register('password')}
          />
          <p
            aria-live="polite"
            className="min-h-5 text-[0.8125rem] leading-5 font-normal text-danger-strong"
          >
            {errors.password?.message ?? ''}
          </p>
        </div>

        <Button
          type="submit"
          isLoading={isSubmitting}
          className="mt-2 w-full"
        >
          <LogIn aria-hidden strokeWidth={1.5} />
          Đăng nhập
        </Button>
      </form>
    </AuthCardShell>
  );
}
