'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';
import { RoomFitPlan } from '@/components/home/RoomFitPlan';
import { RoomFitResultLine } from '@/components/home/RoomFitResultLine';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  ROOM_FIT_DEFAULT,
  ROOM_FIT_LIMIT,
  evaluateRoomFit,
} from '@/constants/home-room-fit';

const ERROR_TEXT = `Nhập từ ${ROOM_FIT_LIMIT.min} đến ${ROOM_FIT_LIMIT.max} cm.`;
const size = z
  .string()
  .regex(/^\d+$/, ERROR_TEXT)
  .refine((v) => {
    const n = Number(v);
    return n >= ROOM_FIT_LIMIT.min && n <= ROOM_FIT_LIMIT.max;
  }, ERROR_TEXT);
const schema = z.object({ width: size, depth: size });
type Values = z.infer<typeof schema>;

const FIELDS = [
  { name: 'width', label: 'Chiều ngang (cm)' },
  { name: 'depth', label: 'Chiều sâu (cm)' },
] as const;

export function RoomFitForm() {
  const {
    register,
    control,
    formState: { errors, isValid },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    mode: 'onChange',
    defaultValues: {
      width: String(ROOM_FIT_DEFAULT.width),
      depth: String(ROOM_FIT_DEFAULT.depth),
    },
  });
  const values = useWatch({ control });
  const parsed = schema.safeParse(values);
  const dims = parsed.success
    ? { width: Number(parsed.data.width), depth: Number(parsed.data.depth) }
    : ROOM_FIT_DEFAULT;
  const result = evaluateRoomFit(dims.width, dims.depth);

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3">
        {FIELDS.map(({ name, label }) => (
          <div key={name} className="flex flex-col gap-1.5">
            <Label htmlFor={`room-fit-${name}`}>{label}</Label>
            <Input
              id={`room-fit-${name}`}
              inputMode="numeric"
              autoComplete="off"
              aria-invalid={!!errors[name]}
              aria-describedby={
                errors[name] ? `room-fit-${name}-error` : undefined
              }
              {...register(name)}
            />
            {errors[name] && (
              <p
                id={`room-fit-${name}-error`}
                className="text-label text-danger-strong"
              >
                {errors[name]?.message}
              </p>
            )}
          </div>
        ))}
      </div>
      <RoomFitPlan {...dims} kind={result.kind} />
      <RoomFitResultLine result={isValid ? result : null} />
    </div>
  );
}
