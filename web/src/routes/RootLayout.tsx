import { Outlet } from 'react-router';
import { T } from '../components/T';
import { ui } from '../content';
import {
  SceneStage,
  ScrollManager,
  SiteFooter,
  SiteHeader,
  SiteProvider,
  useReveal,
  useSite,
} from '../site';

function LayoutBody() {
  const { reduced } = useSite();
  useReveal(reduced);

  return (
    <div className="site">
      <a className="skip-link" href="#main">
        <T value={ui.skip} />
      </a>
      <SceneStage />
      <SiteHeader />
      <Outlet />
      <SiteFooter />
    </div>
  );
}

export default function RootLayout() {
  return (
    <SiteProvider>
      <ScrollManager />
      <LayoutBody />
    </SiteProvider>
  );
}
