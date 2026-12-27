import { COPY } from '@/site/copy';
import { meta } from '@/site/chrome';
import { LegalPage } from '@/site/pages';

const t = COPY.ar;
export const metadata = meta('ar', t.termsH, t.termsBody[0][1], '/terms/');
export default function Page() { return <LegalPage lang="ar" kind="terms" />; }
