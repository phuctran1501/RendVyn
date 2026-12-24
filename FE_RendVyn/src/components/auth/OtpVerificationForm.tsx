'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AUTH_LIMITS, AUTH_MOTION, AUTH_TIMING } from '@/constants/auth';
import { useMotionPreset } from '@/hooks/useMotionPreset';
import { type OtpFormValues, otpSchema } from '@/lib/auth-schemas';

interface OtpVerificationFormProps {
  email: string;
  submitLabel?: string;
  initialCooldownSeconds?: number;
  errorMessage?: string | null;
  isSubmitting?: boolean;
  isResending?: boolean;
  onSubmitOtp: (otpCode: string) => Promise<void> | void;
  onResendOtp: () => Promise<number | void> | void;
}

export function OtpVerificationForm({
  email,
  submitLabel = 'Xác minh email',
  initialCooldownSeconds = AUTH_TIMING.OTP_RESEND_COOLDOWN_SECONDS,
  errorMessage,
  isSubmitting = false,
  isResending = false,
  onSubmitOtp,
  onResendOtp,
}: OtpVerificationFormProps) {
  const prefersReducedMotion = useReducedMotion();
  const fadePreset = useMotionPreset('fade');
  const [cooldownSeconds, setCooldownSeconds] = useState(
    initialCooldownSeconds,
  );

  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setCooldownSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownSeconds]);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<OtpFormValues>({
    resolver: zodResolver(otpSchema),
    defaultValues: { otpCode: '' },
  });

  const otpValue = useWatch({ control, name: 'otpCode' }) ?? '';
  const isOtpReady = otpValue.trim().length === AUTH_LIMITS.OTP_LENGTH;

  async function handleResend() {
    if (cooldownSeconds > 0 || isResending) return;
    const nextCooldown = await onResendOtp();
    setCooldownSeconds(
      typeof nextCooldown === 'number'
        ? nextCooldown
        : AUTH_TIMING.OTP_RESEND_COOLDOWN_SECONDS,
    );
  }

  return (
    <motion.form
      variants={
        prefersReducedMotion
          ? fadePreset
          : {
              hidden: { opacity: 0, y: 8 },
              visible: {
                opacity: 1,
                y: 0,
                transition: {
                  duration: AUTH_MOTION.DURATION_ENTER,
                  ease: AUTH_MOTION.EASE_OUT_EXPO,
                },
              },
            }
      }
      initial="hidden"
      animate="visible"
      onSubmit={handleSubmit((values) => onSubmitOtp(values.otpCode))}
      className="flex flex-col gap-5"
      noValidate
    >
      <p className="text-center text-label text-muted">
        Mã {AUTH_LIMITS.OTP_LENGTH} chữ số đã gửi tới{' '}
        <span className="font-semibold text-ink-strong">{email}</span> (hiệu lực{' '}
        {AUTH_TIMING.OTP_EXPIRES_MINUTES} phút).
      </p>

      <AnimatePresence initial={false}>
        {errorMessage ? (
          <motion.div
            key={errorMessage}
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
            className="rounded-control border border-danger/30 bg-danger/10 px-4 py-3 text-label text-danger-strong"
          >
            {errorMessage}
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div className="flex flex-col gap-2">
        <Label htmlFor="otpCode">Mã OTP</Label>
        <Input
          id="otpCode"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={AUTH_LIMITS.OTP_LENGTH}
          placeholder="000000"
          aria-invalid={Boolean(errors.otpCode)}
          className="text-center text-title font-semibold tracking-[0.4em] tabular-nums"
          {...register('otpCode', {
            onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
              const digitsOnly = event.target.value
                .replace(/\D/g, '')
                .slice(0, AUTH_LIMITS.OTP_LENGTH);
              setValue('otpCode', digitsOnly, { shouldValidate: true });
            },
          })}
        />
        <AnimatePresence initial={false}>
          {errors.otpCode ? (
            <motion.p
              initial={{ opacity: 0, y: -2 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: AUTH_MOTION.DURATION_FAST }}
              className="text-label text-danger-strong"
            >
              {errors.otpCode.message}
            </motion.p>
          ) : null}
        </AnimatePresence>
      </div>

      <div className="flex flex-col gap-2.5">
        <motion.div
          whileTap={
            prefersReducedMotion || !isOtpReady || isSubmitting
              ? undefined
              : { scale: 0.99 }
          }
        >
          <Button
            type="submit"
            isLoading={isSubmitting}
            disabled={!isOtpReady || isSubmitting}
            className="w-full"
          >
            <CheckCircle2 aria-hidden strokeWidth={1.5} />
            {submitLabel}
          </Button>
        </motion.div>

        <Button
          type="button"
          variant="secondary"
          isLoading={isResending}
          disabled={cooldownSeconds > 0 || isResending}
          onClick={handleResend}
          className="w-full tabular-nums"
        >
          <RotateCcw aria-hidden strokeWidth={1.5} />
          {cooldownSeconds > 0
            ? `Gửi lại mã (${cooldownSeconds}s)`
            : 'Gửi lại mã OTP'}
        </Button>
      </div>
    </motion.form>
  );
}
