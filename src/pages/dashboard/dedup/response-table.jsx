import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';

import ResponseTable from 'src/sections/dedup/response-table';
// ----------------------------------------------------------------------

const metadata = { title: `Response list | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <ResponseTable />
    </>
  );
}
