import { COPY } from '@/site/copy';
import { meta } from '@/site/chrome';
import { HomePage } from '@/site/pages';

const t = COPY.en;
export const metadata = meta('en', t.brand, t.heroP, '/');
export default function Page() { return <HomePage lang="en" />; }
