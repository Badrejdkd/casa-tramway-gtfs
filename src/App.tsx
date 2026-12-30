import { Route, Routes } from 'react-router';
import { Layout } from './components/Layout';
import { LinePage } from './features/lines/LinePage';
import { LinesDashboardPage } from './features/lines/LinesDashboardPage';
import { MapPage } from './features/map/MapPage';
import { StopDetailPage } from './features/stops/StopDetailPage';
import { StopsSearchPage } from './features/stops/StopsSearchPage';
import { HomePage } from './pages/HomePage';

// Chaque module ajoute ici ses pages : /arrets et /arrets/:id (B), /carte (C), /lignes et /lignes/:id (D).
export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="/arrets" element={<StopsSearchPage />} />
        <Route path="/arrets/:id" element={<StopDetailPage />} />
        <Route path="/carte" element={<MapPage />} />
        <Route path="/lignes" element={<LinesDashboardPage />} />
        <Route path="/lignes/:id" element={<LinePage />} />
        <Route path="*" element={<p>Page introuvable.</p>} />
      </Route>
    </Routes>
  );
}
