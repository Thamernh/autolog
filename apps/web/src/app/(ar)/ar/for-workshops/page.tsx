import { COPY } from '@/site/copy';
import { meta } from '@/site/chrome';
import { WorkshopsPage } from '@/site/pages';

const t = COPY.ar;
export const metadata = meta('ar', t.wsPageH, t.wsPageP, '/for-workshops/');
export default function Page() { return <WorkshopsPage lang="ar" />; }
