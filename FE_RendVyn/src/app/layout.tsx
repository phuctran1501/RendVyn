import type { Metadata } from 'next';
import { Be_Vietnam_Pro } from 'next/font/google';
import { AppProviders } from '@/components/providers/AppProviders';
import './globals.css';

const beVietnamPro = Be_Vietnam_Pro({
  variable: '--font-be-vietnam-pro',
  subsets: ['vietnamese', 'latin'],
  weight: ['400', '500', '600', '700'],
});

export const metadata: Metadata = {
  title: { default: 'RENDVYN', template: '%s | RENDVYN' },
  description:
    'Sàn nội thất đa nhà bán hàng, xem trước sản phẩm trong không gian sống của bạn.',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="vi" className={`${beVietnamPro.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
