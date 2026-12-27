import { COPY } from '@/site/copy';
import { meta } from '@/site/chrome';
import { LegalPage } from '@/site/pages';

const t = COPY.en;
export const metadata = meta('en', t.termsH, t.termsBody[0][1], '/terms/');
export default function Page() { return <LegalPage lang="en" kind="terms" />; }
