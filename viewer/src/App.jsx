import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Dashboard from './pages/Dashboard';
import TranscriptDetail from './pages/TranscriptDetail';
import Benchmark from './pages/Benchmark';

function App() {
  return (
    <>
      <Header />
      <main className="app-container main-content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/transcript/:id" element={<TranscriptDetail />} />
          <Route path="/benchmark" element={<Benchmark />} />
        </Routes>
      </main>
      
      <footer style={{ 
        marginTop: 'auto', 
        padding: '4rem 0', 
        textAlign: 'center', 
        color: '#444', 
        fontSize: '0.75rem', 
        textTransform: 'uppercase', 
        letterSpacing: '0.2em' 
      }}>
        Professional Transcription Engine &bull; Private Internal Build
      </footer>
    </>
  );
}

export default App;
