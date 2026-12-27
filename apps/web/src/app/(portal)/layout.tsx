import type { ReactNode } from 'react';
import '@/site/site.css';
import { Html } from '@/site/chrome';

export const metadata = { robots: { index: false, follow: false } };
export default function Layout({ children }: { children: ReactNode }) { return <Html lang="en">{children}</Html>; }
