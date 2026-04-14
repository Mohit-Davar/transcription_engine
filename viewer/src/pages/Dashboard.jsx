import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const API_BASE = 'http://localhost:8000/transcription/db';

function Dashboard() {
  const [transcripts, setTranscripts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchTranscripts();
  }, []);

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

  const filteredTranscripts = transcripts.filter(t => 
    t.title?.toLowerCase().includes(search.toLowerCase()) ||
    t.speakers?.some(s => s.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="dashboard-page">
      <div className="page-header">
        <h1 className="page-title">Transcripts</h1>
        <div className="form-group" style={{ maxWidth: '400px', margin: '0 auto 4rem' }}>
          <input 
            type="text" 
            placeholder="Search archive..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="loader"></div>
      ) : filteredTranscripts.length === 0 ? (
        <div style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>No entries found.</div>
      ) : (
        <div className="transcript-grid">
          {filteredTranscripts.map((t) => (
            <Link key={t.id} to={`/transcript/${t.id}`} className="card">
              <div className="card-title">{t.title}</div>
              <div className="card-meta">
                <span>{t.event_date || 'Unknown Date'}</span>
                <span className="tag">{t.speakers?.length > 0 ? t.speakers[0] : 'Contributor'}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default Dashboard;
