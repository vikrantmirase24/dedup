import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';

import EditRemark from 'src/sections/Title/edit';
// ----------------------------------------------------------------------

const metadata = { title: `Menu list | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <EditRemark />
    </>
  );
}
