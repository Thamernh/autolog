import type { ReactNode } from 'react';
import '@/site/site.css';
import { Html } from '@/site/chrome';

export default function Layout({ children }: { children: ReactNode }) { return <Html lang="ar">{children}</Html>; }
