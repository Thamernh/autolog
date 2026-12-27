import { COPY } from '@/site/copy';
import { meta } from '@/site/chrome';
import { FaqPage } from '@/site/pages';

const t = COPY.en;
export const metadata = meta('en', t.faqH, t.faq[0][1], '/faq/');
export default function Page() { return <FaqPage lang="en" />; }
