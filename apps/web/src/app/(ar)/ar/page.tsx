import { COPY } from '@/site/copy';
import { meta } from '@/site/chrome';
import { HomePage } from '@/site/pages';

const t = COPY.ar;
export const metadata = meta('ar', t.brand, t.heroP, '/');
export default function Page() { return <HomePage lang="ar" />; }
