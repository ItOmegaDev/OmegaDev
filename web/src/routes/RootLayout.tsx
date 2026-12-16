import { Outlet } from 'react-router';
import { T } from '../components/T';
import { ui } from '../content';
import {
  ScrollManager,
  SiteFooter,
  SiteHeader,
  SiteProvider,
  useReveal,
  useSite,
} from '../site';
import SignalCanvas from '../signal/SignalCanvas';
import Cursor from '../signal/Cursor';
import Palette from '../signal/Palette';

function LayoutBody() {
  const { reduced } = useSite();
  useReveal(reduced);

  return (
    <div className="site">
      <a className="skip-link" href="#main">
        <T value={ui.skip} />
      </a>
      <SignalCanvas reduced={reduced} />
      <div className="scope-ground" aria-hidden="true" />
      <Cursor />
      <Palette />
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
