import type { ReactNode } from 'react';

/** Root layout — locale-specific `<html dir>` is set in `[locale]/layout.tsx`. */
export default function RootLayout({ children }: { children: ReactNode }) {
  return children;
}
