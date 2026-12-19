import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// Khai báo token riêng, nếu không twMerge coi text-label là màu chữ và xóa nhầm class.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: ['display', 'headline', 'title', 'body', 'label'],
      radius: ['control', 'card', 'dialog'],
      shadow: ['card', 'card-hover', 'raised'],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
