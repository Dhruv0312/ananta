import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AnantaProvider } from './context/AnantaContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { TextsPage } from './pages/TextsPage';
import { TextReaderPage } from './pages/TextReaderPage';
import { ChantsPage } from './pages/ChantsPage';
import { ChantReaderPage } from './pages/ChantReaderPage';
import { MeditationsPage } from './pages/MeditationsPage';

export const App: React.FC = () => {
  return (
    <AnantaProvider>
      <BrowserRouter>
        <Layout>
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
        </Layout>
      </BrowserRouter>
    </AnantaProvider>
  );
};

export default App;
