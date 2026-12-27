import { COPY } from '@/site/copy';
import { meta } from '@/site/chrome';
import { AboutPage } from '@/site/pages';

const t = COPY.ar;
export const metadata = meta('ar', t.aboutH, t.aboutP, '/about/');
export default function Page() { return <AboutPage lang="ar" />; }
