import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';

import DedupAdd from 'src/sections/dedup/dedup-add';
// ----------------------------------------------------------------------

const metadata = { title: `Menu list | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <DedupAdd />
    </>
  );
}
