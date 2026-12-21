'use client';

import { motion, useReducedMotion } from 'framer-motion';
import {
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
} from 'react';
import { CONTAINER_CLASS } from '@/components/layout/styles';
import {
  BUYING_TABS,
  BUYING_TITLE,
  type BuyingTabId,
} from '@/constants/home-questions';
import { cn } from '@/lib/utils';
import { HouseholdPanel } from './BuyingHouseholdPanel';
import { BuyingTab } from './BuyingTab';
import { ColorsPanel, DeliveryPanel, FitPanel } from './BuyingQuestionPanels';

const DESKTOP_QUERY = '(min-width: 1024px)';

function subscribe(onChange: () => void) {
  const media = window.matchMedia(DESKTOP_QUERY);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

const PANELS: Record<BuyingTabId, () => React.JSX.Element> = {
  fit: FitPanel,
  colors: ColorsPanel,
  delivery: DeliveryPanel,
  household: HouseholdPanel,
};

function Panel({ id, reduced }: { id: BuyingTabId; reduced: boolean }) {
  const Content = PANELS[id];
  return (
    <motion.div
      id={`buying-panel-${id}`}
      initial={reduced ? false : { opacity: 0.2, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 0.8, 0.24, 1] }}
    >
      <Content />
    </motion.div>
  );
}

/** Mục "Bốn câu hỏi trước khi xuống tiền": tab dọc bên trái, thẻ nội dung bên phải; điện thoại là accordion. */
export function HomeBuyingQuestions() {
  const [selected, setSelected] = useState<BuyingTabId>('fit');
  const reduced = useReducedMotion() ?? false;
  const isDesktop = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(DESKTOP_QUERY).matches,
    () => false,
  );
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const move = (index: number) => {
    const next = (index + BUYING_TABS.length) % BUYING_TABS.length;
    setSelected(BUYING_TABS[next].id);
    tabRefs.current[next]?.focus();
  };

  const onKeyDown = (event: KeyboardEvent, index: number) => {
    const keys: Record<string, number> = {
      ArrowDown: index + 1,
      ArrowUp: index - 1,
      Home: 0,
      End: BUYING_TABS.length - 1,
    };
    if (!(event.key in keys)) return;
    event.preventDefault();
    move(keys[event.key]);
  };

  return (
    <section
      aria-labelledby="home-questions"
      className={cn(CONTAINER_CLASS, 'scroll-mt-24 py-16 lg:py-24')}
    >
      <h2
        id="home-questions"
        className="mb-8 max-w-3xl text-headline text-balance text-ink-strong md:text-display lg:mb-12"
      >
        {BUYING_TITLE}
      </h2>
      <div className="grid gap-8 lg:grid-cols-[42fr_55fr] lg:justify-between">
        <div
          role={isDesktop ? 'tablist' : undefined}
          aria-orientation={isDesktop ? 'vertical' : undefined}
          aria-label={isDesktop ? BUYING_TITLE : undefined}
          className="flex flex-col self-start border-b border-line"
        >
          {BUYING_TABS.map((tab, index) => {
            const active = tab.id === selected;
            return (
              <div key={tab.id}>
                <BuyingTab
                  ref={(node) => {
                    tabRefs.current[index] = node;
                  }}
                  label={tab.label}
                  active={active}
                  role={isDesktop ? 'tab' : undefined}
                  aria-selected={isDesktop ? active : undefined}
                  aria-expanded={isDesktop ? undefined : active}
                  aria-controls={`buying-panel-${tab.id}`}
                  tabIndex={isDesktop && !active ? -1 : 0}
                  onClick={() => setSelected(tab.id)}
                  onKeyDown={(event) => onKeyDown(event, index)}
                />
                {!isDesktop && active && (
                  <div className="pb-6">
                    <Panel key={tab.id} id={tab.id} reduced={reduced} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
        {isDesktop && (
          <div
            role="tabpanel"
            aria-label={BUYING_TABS.find((t) => t.id === selected)?.label}
          >
            <Panel key={selected} id={selected} reduced={reduced} />
          </div>
        )}
      </div>
    </section>
  );
}
