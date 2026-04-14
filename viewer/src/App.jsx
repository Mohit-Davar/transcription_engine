import React, { useState, useEffect } from 'react';
import { Search, ChevronLeft, Calendar, User, Tag, FileText, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const API_BASE = 'http://localhost:8000/transcription/db';

function App() {
  const [transcripts, setTranscripts] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [transcript, setTranscript] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('raw'); // 'raw', 'corrected', 'summary'

  useEffect(() => {
    fetchTranscripts();
  }, []);

  useEffect(() => {
    if (selectedId) {
      fetchTranscript(selectedId);
    }
  }, [selectedId]);

  const fetchTranscripts = async () => {
    try {
      const resp = await fetch(`${API_BASE}/transcripts/?limit=100`);
      const data = await resp.json();
      setTranscripts(data.data || []);
      setLoading(false);
    } catch (err) {
      console.error('Failed to fetch transcripts:', err);
      setLoading(false);
    }
  };

  const fetchTranscript = async (id) => {
    setLoading(true);
    try {
      const resp = await fetch(`${API_BASE}/transcripts/${id}`);
      const data = await resp.json();
      setTranscript(data.data);
      setLoading(false);
    } catch (err) {
      console.error('Failed to fetch transcript:', err);
      setLoading(false);
    }
  };

  const filteredTranscripts = transcripts.filter(t => 
    t.title?.toLowerCase().includes(search.toLowerCase()) ||
    t.speakers?.some(s => s.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="app-container">
      <header>
        <div className="logo">
          <Activity size={24} />
          Transcript<span>Viewer</span>
        </div>
        {!selectedId && (
          <div className="search-container">
            <Search className="search-icon" size={18} />
            <input 
              type="text" 
              className="search-input" 
              placeholder="Search by title or speaker..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        )}
      </header>

      <main>
        <AnimatePresence mode="wait">
          {!selectedId ? (
            <motion.div 
              key="list"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="transcript-grid"
            >
              {loading ? (
                <div style={{ textAlign: 'center', gridColumn: '1/-1', padding: '4rem' }}>Loading transcripts...</div>
              ) : filteredTranscripts.length === 0 ? (
                <div style={{ textAlign: 'center', gridColumn: '1/-1', padding: '4rem', color: 'var(--text-secondary)' }}>No transcripts found.</div>
              ) : filteredTranscripts.map((t) => (
                <div key={t.id} className="card" onClick={() => setSelectedId(t.id)}>
                  <div className="card-title">{t.title}</div>
                  <div className="card-meta">
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <Calendar size={14} /> {t.event_date || 'N/A'}
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <User size={14} /> {t.speakers?.length > 0 ? t.speakers[0] : 'Unknown'}
                    </span>
                  </div>
                  <div className="card-meta" style={{ marginTop: '0.5rem' }}>
                    {t.tags?.slice(0, 3).map(tag => (
                      <span key={tag} className="tag">{tag}</span>
                    ))}
                  </div>
                </div>
              ))}
            </motion.div>
          ) : (
            <motion.div 
              key="detail"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="detail-view"
            >
              <button className="back-btn" onClick={() => { setSelectedId(null); setTranscript(null); }}>
                <ChevronLeft size={20} /> Back to Dashboard
              </button>

              {loading || !transcript ? (
                <div style={{ textAlign: 'center', padding: '4rem' }}>Loading details...</div>
              ) : (
                <div className="transcript-content">
                  <h1 style={{ marginBottom: '0.5rem' }}>{transcript.title}</h1>
                  <div className="card-meta" style={{ marginBottom: '2rem' }}>
                    <span>{transcript.event_date}</span>
                    <span>•</span>
                    <span>{transcript.loc}</span>
                    {transcript.speakers?.length > 0 && (
                      <>
                        <span>•</span>
                        <span>{transcript.speakers.join(', ')}</span>
                      </>
                    )}
                  </div>

                  <div className="tabs">
                    <div 
                      className={`tab ${activeTab === 'raw' ? 'active' : ''}`}
                      onClick={() => setActiveTab('raw')}
                    >
                      Raw Text
                    </div>
                    <div 
                      className={`tab ${activeTab === 'corrected' ? 'active' : ''}`}
                      onClick={() => setActiveTab('corrected')}
                    >
                      Corrected Text
                    </div>
                    <div 
                      className={`tab ${activeTab === 'summary' ? 'active' : ''}`}
                      onClick={() => setActiveTab('summary')}
                    >
                      Summary
                    </div>
                  </div>

                  <div className="content-section">
                    <div className="text-block">
                      {activeTab === 'raw' && (transcript.raw_text || "No raw text available.")}
                      {activeTab === 'corrected' && (transcript.corrected_text || "No corrected text available.")}
                      {activeTab === 'summary' && (transcript.summary || "No summary available.")}
                    </div>
                  </div>

                  {transcript.tags?.length > 0 && (
                    <div className="content-section">
                      <h2>Tags</h2>
                      <div className="card-meta">
                        {transcript.tags.map(tag => <span key={tag} className="tag">{tag}</span>)}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer style={{ marginTop: 'auto', padding: '2rem 0', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
        Built for Bitcoin Transcription Engine &bull; Local View Only
      </footer>
    </div>
  );
}

export default App;
