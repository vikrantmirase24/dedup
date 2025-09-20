import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';

import DedupList from 'src/sections/dedup/dedup-list';
// ----------------------------------------------------------------------

const metadata = { title: `Menu list | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <DedupList />
    </>
  );
}
