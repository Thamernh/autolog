import { COPY } from '@/site/copy';
import { meta } from '@/site/chrome';
import { LegalPage } from '@/site/pages';

const t = COPY.en;
export const metadata = meta('en', t.privacyH, t.privacyBody[0][1], '/privacy/');
export default function Page() { return <LegalPage lang="en" kind="privacy" />; }
