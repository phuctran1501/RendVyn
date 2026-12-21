import { useId, type ComponentProps } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface NumberFieldProps extends ComponentProps<'input'> {
  label: string;
  error?: string;
}

/** Ô nhập số nguyên có nhãn và lỗi ngay bên dưới. */
export function NumberField({ label, error, ...props }: NumberFieldProps) {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        inputMode="numeric"
        autoComplete="off"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        {...props}
      />
      {error && (
        <p id={errorId} role="alert" className="text-label text-danger-strong">
          {error}
        </p>
      )}
    </div>
  );
}
