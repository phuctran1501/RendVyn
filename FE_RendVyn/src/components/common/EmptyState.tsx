import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { StateMessage } from '@/components/common/StateMessage';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  /** Hành động tiếp theo, thường là một Button. */
  action?: ReactNode;
}

export function EmptyState(props: EmptyStateProps) {
  return <StateMessage {...props} />;
}
