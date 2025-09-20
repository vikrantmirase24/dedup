import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';

import TitleList from 'src/sections/Title/list';
// ----------------------------------------------------------------------

const metadata = { title: `Menu list | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <TitleList />
    </>
  );
}
