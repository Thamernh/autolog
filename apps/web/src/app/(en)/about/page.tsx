import { COPY } from '@/site/copy';
import { meta } from '@/site/chrome';
import { AboutPage } from '@/site/pages';

const t = COPY.en;
export const metadata = meta('en', t.aboutH, t.aboutP, '/about/');
export default function Page() { return <AboutPage lang="en" />; }
