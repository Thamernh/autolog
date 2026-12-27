import { COPY } from '@/site/copy';
import { meta } from '@/site/chrome';
import { LegalPage } from '@/site/pages';

const t = COPY.ar;
export const metadata = meta('ar', t.privacyH, t.privacyBody[0][1], '/privacy/');
export default function Page() { return <LegalPage lang="ar" kind="privacy" />; }
