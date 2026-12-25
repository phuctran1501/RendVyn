'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { UserPlus } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { authApi } from '@/api/authApi';
import { AuthCardShell } from '@/components/auth/AuthCardShell';
import { OtpVerificationForm } from '@/components/auth/OtpVerificationForm';
import { PasswordInput } from '@/components/auth/PasswordInput';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  AUTH_MESSAGES,
  AUTH_MOTION,
  AUTH_QUERY_PARAMS,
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
import { type RegisterFormValues, registerSchema } from '@/lib/auth-schemas';

export function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const toast = useToast();
  const prefersReducedMotion = useReducedMotion();

  const initialStepParam = searchParams.get(AUTH_QUERY_PARAMS.STEP);
  const initialEmailParam = searchParams.get(AUTH_QUERY_PARAMS.EMAIL)?.trim();
  const startAtVerify =
    initialStepParam === AUTH_QUERY_PARAMS.STEP_VERIFY &&
    Boolean(initialEmailParam);

  const [step, setStep] = useState<'register' | 'verify'>(
    startAtVerify ? 'verify' : 'register',
  );
  const [registeredEmail, setRegisteredEmail] = useState(
    startAtVerify && initialEmailParam ? initialEmailParam : '',
  );
  const [serverError, setServerError] = useState<string | null>(null);
  const [otpError, setOtpError] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
    },
  });

  async function onSubmitRegister(values: RegisterFormValues) {
    setServerError(null);
    const normalizedEmail = values.email.trim().toLowerCase();

    try {
      await authApi.register({
        fullName: values.fullName.trim(),
        email: normalizedEmail,
        phone: values.phone?.trim() ? values.phone.trim() : undefined,
        password: values.password,
      });
      toast.showSuccess(AUTH_MESSAGES.REGISTER_SUCCESS);
      setRegisteredEmail(normalizedEmail);
      setOtpError(null);
      setStep('verify');
    } catch (error) {
      const status = getErrorStatus(error);
      if (status === 429) {
        setServerError(AUTH_MESSAGES.RATE_LIMITED);
        return;
      }
      setServerError(getErrorMessage(error));
    }
  }

  async function handleVerifyOtp(otpCode: string) {
    setOtpError(null);
    setIsVerifying(true);
    try {
      await authApi.verifyEmail({ email: registeredEmail, otpCode });
      toast.showSuccess(AUTH_MESSAGES.VERIFY_EMAIL_SUCCESS);
      router.push(ROUTES.LOGIN);
    } catch (error) {
      const code = getErrorCode(error);
      if (code === ERROR_CODE.ACCOUNT_LOCKED) {
        setOtpError(AUTH_MESSAGES.ACCOUNT_LOCKED);
      } else {
        setOtpError(getErrorMessage(error));
      }
    } finally {
      setIsVerifying(false);
    }
  }

  async function handleResendOtp(): Promise<number> {
    setOtpError(null);
    setIsResending(true);
    try {
      const res = await authApi.resendOtp({
        email: registeredEmail,
        purpose: 'VERIFY_EMAIL',
      });
      toast.showSuccess(AUTH_MESSAGES.RESEND_OTP_SUCCESS);
      return (
        res.data?.cooldownSeconds ?? AUTH_TIMING.OTP_RESEND_COOLDOWN_SECONDS
      );
    } catch (error) {
      setOtpError(getErrorMessage(error));
      return AUTH_TIMING.OTP_RESEND_COOLDOWN_SECONDS;
    } finally {
      setIsResending(false);
    }
  }

  const isVerifyStep = step === 'verify';

  return (
    <AuthCardShell
      title={isVerifyStep ? 'Xác minh email' : 'Đăng ký tài khoản'}
      description={
        isVerifyStep
          ? 'Nhập mã OTP vừa nhận để kích hoạt tài khoản của bạn.'
          : 'Tạo tài khoản khách hàng để lưu thiết kế phòng và mua sắm.'
      }
      maxWidthClassName="max-w-[460px]"
      footer={
        <span>
          Đã có tài khoản?{' '}
          <Link
            href={ROUTES.LOGIN}
            className="font-semibold text-primary hover:underline"
          >
            Đăng nhập
          </Link>
        </span>
      }
    >
      <AnimatePresence mode="wait" initial={false}>
        {isVerifyStep ? (
          <OtpVerificationForm
            key="verify-step"
            email={registeredEmail}
            initialCooldownSeconds={
              startAtVerify ? 0 : AUTH_TIMING.OTP_RESEND_COOLDOWN_SECONDS
            }
            errorMessage={otpError}
            isSubmitting={isVerifying}
            isResending={isResending}
            onSubmitOtp={handleVerifyOtp}
            onResendOtp={handleResendOtp}
          />
        ) : (
          <motion.form
            key="register-step"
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
            onSubmit={handleSubmit(onSubmitRegister)}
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
              <Label htmlFor="reg-fullName">Họ và tên</Label>
              <Input
                id="reg-fullName"
                autoComplete="name"
                placeholder="Nguyễn Văn An"
                aria-invalid={Boolean(errors.fullName)}
                {...register('fullName')}
              />
              <p
                aria-live="polite"
                className="min-h-5 text-[0.8125rem] leading-5 font-normal text-danger-strong"
              >
                {errors.fullName?.message ?? ''}
              </p>
            </div>

            <div className="flex min-w-0 flex-col gap-1.5">
              <Label htmlFor="reg-email">Email</Label>
              <Input
                id="reg-email"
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
              <Label htmlFor="reg-phone">
                Số điện thoại{' '}
                <span className="font-normal text-muted">(tùy chọn)</span>
              </Label>
              <Input
                id="reg-phone"
                type="tel"
                autoComplete="tel"
                placeholder="0901234567"
                aria-invalid={Boolean(errors.phone)}
                {...register('phone')}
              />
              <p
                aria-live="polite"
                className="min-h-5 text-[0.8125rem] leading-5 font-normal text-danger-strong"
              >
                {errors.phone?.message ?? ''}
              </p>
            </div>

            <div className="flex min-w-0 flex-col gap-1.5">
              <Label htmlFor="reg-password">Mật khẩu</Label>
              <PasswordInput
                id="reg-password"
                autoComplete="new-password"
                placeholder="Ít nhất 8 ký tự (hoa, thường, số)"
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

            <div className="flex min-w-0 flex-col gap-1.5">
              <Label htmlFor="reg-confirmPassword">Xác nhận mật khẩu</Label>
              <PasswordInput
                id="reg-confirmPassword"
                autoComplete="new-password"
                placeholder="Nhập lại mật khẩu"
                aria-invalid={Boolean(errors.confirmPassword)}
                {...register('confirmPassword')}
              />
              <p
                aria-live="polite"
                className="min-h-5 text-[0.8125rem] leading-5 font-normal text-danger-strong"
              >
                {errors.confirmPassword?.message ?? ''}
              </p>
            </div>

            <Button
              type="submit"
              isLoading={isSubmitting}
              className="mt-2 w-full"
            >
              <UserPlus aria-hidden strokeWidth={1.5} />
              Đăng ký tài khoản
            </Button>
          </motion.form>
        )}
      </AnimatePresence>
    </AuthCardShell>
  );
}
