import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';

import UserAdd from 'src/sections/user-management/user/user-add';
// ----------------------------------------------------------------------

const metadata = { title: `Menu list | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <UserAdd />
    </>
  );
}
