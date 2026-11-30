import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AnantaProvider } from './context/AnantaContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';

const TextsPage = lazy(() =>
  import('./pages/TextsPage').then((m) => ({ default: m.TextsPage }))
);
const TextReaderPage = lazy(() =>
  import('./pages/TextReaderPage').then((m) => ({ default: m.TextReaderPage }))
);
const ChantsPage = lazy(() =>
  import('./pages/ChantsPage').then((m) => ({ default: m.ChantsPage }))
);
const ChantReaderPage = lazy(() =>
  import('./pages/ChantReaderPage').then((m) => ({ default: m.ChantReaderPage }))
);
const MeditationsPage = lazy(() =>
  import('./pages/MeditationsPage').then((m) => ({ default: m.MeditationsPage }))
);

const PageFallback: React.FC = () => (
  <div className="py-20 text-center text-[13.5px] italic" style={{ color: 'var(--ink-muted)' }}>
    Opening…
  </div>
);

export const App: React.FC = () => {
  return (
    <AnantaProvider>
      <BrowserRouter>
        <Layout>
          <Suspense fallback={<PageFallback />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/texts" element={<TextsPage />} />
              <Route path="/reader" element={<TextReaderPage />} />
              <Route path="/reader/:slug" element={<TextReaderPage />} />
              <Route path="/chants" element={<ChantsPage />} />
              <Route path="/chants/:id" element={<ChantReaderPage />} />
              <Route path="/meditations" element={<MeditationsPage />} />
              {/* Redirect overlapping legacy tabs to clean unified Scriptures view */}
              <Route path="/explore" element={<Navigate to="/texts" replace />} />
              <Route path="/wisdom" element={<Navigate to="/texts?tradition=commentary" replace />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </Layout>
      </BrowserRouter>
    </AnantaProvider>
  );
};

export default App;
