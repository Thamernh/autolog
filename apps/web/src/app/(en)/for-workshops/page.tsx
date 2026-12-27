import { COPY } from '@/site/copy';
import { meta } from '@/site/chrome';
import { WorkshopsPage } from '@/site/pages';

const t = COPY.en;
export const metadata = meta('en', t.wsPageH, t.wsPageP, '/for-workshops/');
export default function Page() { return <WorkshopsPage lang="en" />; }
