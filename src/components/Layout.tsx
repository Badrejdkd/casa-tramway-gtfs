import { Link, Outlet } from 'react-router';
import { FeedNotice } from './FeedNotice';

export function Layout() {
  return (
    <>
      <header className="header">
        <Link to="/">Casa Tramway</Link>
      </header>
      <FeedNotice />
      <main>
        <Outlet />
      </main>
    </>
  );
}
