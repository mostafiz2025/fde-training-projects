import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '@fontsource/hind-siliguri/400.css';
import '@fontsource/hind-siliguri/500.css';
import '@fontsource/hind-siliguri/600.css';
import '@fontsource/hind-siliguri/700.css';
import { Shell } from '@/components/Shell';
import './globals.css';

export const metadata: Metadata = { title: 'Acme Textiles leave', description: 'Apply for and decide leave' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
