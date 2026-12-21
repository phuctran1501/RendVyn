'use client';

import { motion } from 'framer-motion';
import { Info, TriangleAlert } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { SQUARE_TABLE_IMAGE } from '@/constants/home-images';
import { BUYING_HOUSEHOLD } from '@/constants/home-questions';
import { cn } from '@/lib/utils';
import { HoverGlow } from './HoverGlow';
import { PanelFrame } from './BuyingQuestionPanels';

type Answer = 'yes' | 'no';

const ANSWERS: readonly { id: Answer; label: string }[] = [
  { id: 'yes', label: 'Có' },
  { id: 'no', label: 'Không' },
];

export function HouseholdPanel() {
  const [answer, setAnswer] = useState<Answer | null>(null);

  const media = (
    <div className="relative aspect-[2/1] bg-surface">
      <Image
        src={SQUARE_TABLE_IMAGE}
        alt="Bàn chữ nhật Thốt"
        fill
        sizes="(min-width: 1024px) 55vw, 100vw"
        className="object-contain"
      />
    </div>
  );

  return (
    <PanelFrame media={media}>
      <p className="text-title text-ink-strong">{BUYING_HOUSEHOLD.question}</p>
      <div className="flex gap-3">
        {ANSWERS.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={answer === item.id}
            onClick={() => setAnswer(item.id)}
            className={cn(
              'relative min-h-11 min-w-28 cursor-pointer overflow-hidden rounded-full border px-8 font-semibold transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-primary-light focus-visible:ring-offset-2 focus-visible:outline-none',
              answer === item.id
                ? 'border-primary bg-primary text-white'
                : 'border-line-strong bg-primary-50 text-ink-strong',
            )}
          >
            <HoverGlow />
            <span className="relative">{item.label}</span>
          </button>
        ))}
      </div>
      <p className="flex items-center gap-2 text-label text-muted">
        <Info aria-hidden strokeWidth={1.5} className="size-4 shrink-0" />
        {BUYING_HOUSEHOLD.note}
      </p>
      {answer && (
        <motion.div
          key={answer}
          role="status"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.2 }}
        >
          {answer === 'yes' ? (
            <div className="flex items-start gap-3 rounded-control bg-warning/10 p-4 text-warning-strong">
              <TriangleAlert
                aria-hidden
                strokeWidth={1.5}
                className="mt-0.5 size-5 shrink-0"
              />
              <div className="flex flex-col gap-1">
                <p>{BUYING_HOUSEHOLD.warning}</p>
                <Link
                  href={BUYING_HOUSEHOLD.linkHref}
                  className="font-semibold underline underline-offset-2"
                >
                  {BUYING_HOUSEHOLD.linkLabel}
                </Link>
              </div>
            </div>
          ) : (
            <p className="flex items-start gap-2 text-label text-muted">
              <Info
                aria-hidden
                strokeWidth={1.5}
                className="mt-0.5 size-4 shrink-0"
              />
              {BUYING_HOUSEHOLD.reminder}
            </p>
          )}
        </motion.div>
      )}
    </PanelFrame>
  );
}
