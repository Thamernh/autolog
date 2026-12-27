import { COPY } from '@/site/copy';
import { meta } from '@/site/chrome';
import { HowPage } from '@/site/pages';

const t = COPY.ar;
export const metadata = meta('ar', t.howH, t.howIntro, '/how-it-works/');
export default function Page() { return <HowPage lang="ar" />; }
