import { paths } from 'src/routes/paths';

import { CONFIG } from 'src/config-global';

import { SvgColor } from 'src/components/svg-color';

// ----------------------------------------------------------------------

const icon = (name) => <SvgColor src={`${CONFIG.assetsDir}/assets/icons/navbar/${name}.svg`} />;

const ICONS = {
  user: icon('ic-user'),
  calendar: icon('ic-calendar'),
  menuItem: icon('ic-menu-item'),
  dashboard: icon('ic-dashboard'),
};

// ----------------------------------------------------------------------

export const navData = [
  /**
   * Overview
   */
  {
    subheader: 'Dashboard',
    items: [
      { title: 'Dashboard', path: paths.dashboard.root, icon: ICONS.dashboard },
    ],
  },
  /**
   * Management
   */
  {
    subheader: 'Management',
    items: [
      {
        title: 'User Management',
        path: paths.dashboard.root, 
        icon: ICONS.user,
        children: [
           { title: 'Menu', path: paths.dashboard.dedupadd },
          { title: 'Role', path: paths.dashboard.titlelist },
          { title: 'User', path: paths.dashboard.usertable },
          // { title: 'Remark List', path: paths.dashboard.dedupremark },
        ],
      },
      {
        title: 'Dedup',
        path: paths.dashboard.root, 
        icon: ICONS.user,
        children: [
           { title: 'Run Dedup', path: paths.dashboard.dedupadd },
          { title: 'Remark Master', path: paths.dashboard.titlelist },
          { title: 'Log List', path: paths.dashboard.deduplist },
          { title: 'Remark List', path: paths.dashboard.dedupremark },
        ],
      },
    ],
  },
];
