import { useEffect, useState } from 'react';
import {
  Avatar, Button, makeStyles, mergeClasses
} from '@fluentui/react-components';
import {
  Box24Regular, Home24Regular, People24Regular, Grid24Regular,
  Receipt24Regular, Settings24Regular, Search24Regular, Alert24Regular,
  Navigation24Regular
} from '@fluentui/react-icons';
import { navigation } from './config.js';
import Dashboard from './pages/Dashboard.jsx';
import EntityPage from './pages/EntityPage.jsx';
import Settings from './pages/Settings.jsx';

const icons = {
  home: Home24Regular, box: Box24Regular, grid: Grid24Regular,
  people: People24Regular, receipt: Receipt24Regular, settings: Settings24Regular
};

const useStyles = makeStyles({
  shell: { minHeight: '100vh', display: 'flex', backgroundColor: '#f6f7fb' },
  sidebar: { width: '244px', backgroundColor: '#fff', borderRight: '1px solid #e8eaf0', padding: '22px 14px', display: 'flex', flexDirection: 'column', flexShrink: 0 },
  brand: { display: 'flex', alignItems: 'center', gap: '11px', padding: '4px 10px 28px' },
  brandIcon: { backgroundColor: '#e8eaff', color: '#4f46e5', width: '38px', height: '38px', borderRadius: '12px', display: 'grid', placeItems: 'center' },
  nav: { display: 'grid', gap: '5px' },
  navButton: { width: '100%', justifyContent: 'flex-start', height: '44px', paddingLeft: '13px', color: '#687085', borderRadius: '9px', fontWeight: 500 },
  activeNav: { backgroundColor: '#eeefff', color: '#4f46e5', fontWeight: 650 },
  sidebarFoot: { marginTop: 'auto', borderTop: '1px solid #eceef3', padding: '18px 8px 0', display: 'flex', alignItems: 'center', gap: '10px' },
  main: { flex: 1, minWidth: 0 },
  topbar: { height: '76px', backgroundColor: '#fff', borderBottom: '1px solid #e8eaf0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 34px' },
  topActions: { display: 'flex', alignItems: 'center', gap: '15px' },
  content: { maxWidth: '1500px', margin: '0 auto', padding: '30px 34px 48px' }
});

export default function App() {
  const styles = useStyles();
  const [page, setPage] = useState('dashboard');
  const current = navigation.find((item) => item.id === page);
  useEffect(() => {
    const navigate = (event) => setPage(event.detail);
    window.addEventListener('techmart:navigate', navigate);
    return () => window.removeEventListener('techmart:navigate', navigate);
  }, []);
  return (
    <div className={styles.shell}>
      <aside className={mergeClasses(styles.sidebar, 'tm-sidebar')}>
        <div className={mergeClasses(styles.brand, 'tm-brand')}>
          <div className={styles.brandIcon}><Box24Regular /></div>
          <div className={mergeClasses(styles.brandName, 'tm-brand-name')}>
            <strong style={{ display: 'block', fontSize: 17, color: '#202538', letterSpacing: '-.3px' }}>TechMart</strong>
            <span style={{ fontSize: 11, color: '#8a90a1' }}>ADMIN CONSOLE</span>
          </div>
        </div>
        <nav className={styles.nav} aria-label="Main navigation">
          {navigation.map((item) => {
            const Icon = icons[item.icon];
            return (
              <Button key={item.id} appearance="subtle" icon={<Icon />} className={mergeClasses(styles.navButton, page === item.id && styles.activeNav, 'tm-nav-button')} onClick={() => setPage(item.id)}>
                <span className={mergeClasses(styles.navLabel, 'tm-nav-label')}>{item.label}</span>
              </Button>
            );
          })}
        </nav>
        <div className={mergeClasses(styles.sidebarFoot, 'tm-sidebar-foot')}>
          <Avatar name="Jordan Lee" color="brand" size={32} />
          <div className={mergeClasses(styles.profileText, 'tm-profile-text')}><strong style={{ fontSize: 13, display: 'block' }}>Jordan Lee</strong><span style={{ fontSize: 11, color: '#8a90a1' }}>Store admin</span></div>
        </div>
      </aside>
      <main className={styles.main}>
        <header className={mergeClasses(styles.topbar, 'tm-topbar')}>
          <div style={{ color: '#7d8495', fontSize: 13, display: 'flex', alignItems: 'center', gap: 7 }}>
            <Navigation24Regular fontSize={16} /> Store management <span style={{ color: '#c3c6d0' }}>/</span> <strong style={{ color: '#34394b' }}>{current?.label}</strong>
          </div>
          <div className={styles.topActions}>
            <Button appearance="subtle" icon={<Search24Regular />} aria-label="Search" />
            <Button appearance="subtle" icon={<Alert24Regular />} aria-label="Notifications" />
            <span style={{ height: 24, borderLeft: '1px solid #e8eaf0' }} />
            <Avatar name="Jordan Lee" color="brand" size={32} />
          </div>
        </header>
        <section className={mergeClasses(styles.content, 'tm-content')}>
          {page === 'dashboard' && <Dashboard />}
          {['products', 'categories', 'customers', 'orders'].includes(page) && <EntityPage key={page} resource={page} />}
          {page === 'settings' && <Settings />}
        </section>
      </main>
    </div>
  );
}
