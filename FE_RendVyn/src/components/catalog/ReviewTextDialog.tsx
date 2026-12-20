'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useId } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

const MIN_LENGTH = 5;
const MAX_LENGTH = 500;

const schema = z.object({
  text: z
    .string()
    .trim()
    .min(MIN_LENGTH, `Nhập ít nhất ${MIN_LENGTH} ký tự.`)
    .max(MAX_LENGTH, `Nhập tối đa ${MAX_LENGTH} ký tự.`),
});

interface ReviewTextFormProps {
  label: string;
  submitLabel: string;
  defaultText?: string;
  isLoading: boolean;
  onSubmit: (text: string) => void;
}

function ReviewTextForm({
  label,
  submitLabel,
  defaultText = '',
  isLoading,
  onSubmit,
}: ReviewTextFormProps) {
  const fieldId = useId();
  const errorId = `${fieldId}-error`;
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { text: defaultText },
  });

  return (
    <form
      noValidate
      onSubmit={handleSubmit(({ text }) => onSubmit(text))}
      className="flex flex-col gap-4"
    >
      <div className="flex flex-col gap-2">
        <Label htmlFor={fieldId}>{label}</Label>
        <Textarea
          id={fieldId}
          aria-invalid={errors.text ? true : undefined}
          aria-describedby={errors.text ? errorId : undefined}
          {...register('text')}
        />
        {errors.text && (
          <p
            id={errorId}
            role="alert"
            className="text-label text-danger-strong"
          >
            {errors.text.message}
          </p>
        )}
      </div>
      <DialogFooter>
        <Button type="submit" isLoading={isLoading}>
          {submitLabel}
        </Button>
      </DialogFooter>
    </form>
  );
}

interface ReviewTextDialogProps extends ReviewTextFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
}

/** Hộp thoại một ô nhập, dùng cho báo cáo đánh giá và phản hồi của shop. */
export function ReviewTextDialog({
  open,
  onOpenChange,
  title,
  description,
  ...formProps
}: ReviewTextDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!formProps.isLoading) onOpenChange(nextOpen);
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <ReviewTextForm {...formProps} />
      </DialogContent>
    </Dialog>
  );
}
