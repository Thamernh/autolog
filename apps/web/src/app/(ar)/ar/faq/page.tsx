import { COPY } from '@/site/copy';
import { meta } from '@/site/chrome';
import { FaqPage } from '@/site/pages';

const t = COPY.ar;
export const metadata = meta('ar', t.faqH, t.faq[0][1], '/faq/');
export default function Page() { return <FaqPage lang="ar" />; }
