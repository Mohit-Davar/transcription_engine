import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

const API_BASE = 'http://localhost:8000/transcription/db';

function TranscriptDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [transcript, setTranscript] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('raw'); // 'raw', 'corrected', 'summary'

  useEffect(() => {
    fetchTranscript();
  }, [id]);

  const fetchTranscript = async () => {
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

  if (loading) return <div className="loader" style={{ marginTop: '10rem' }}></div>;
  if (!transcript) return <div style={{ textAlign: 'center', marginTop: '10rem' }}>Entry not found.</div>;

  return (
    <div className="transcript-detail">
      <button className="gold-btn" style={{ marginBottom: '3rem', padding: '0.75rem 1.5rem' }} onClick={() => navigate('/')}>
        ← Back
      </button>

      <div className="transcript-header">
        <h1>{transcript.title}</h1>
        <div className="meta-bar">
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
      </div>

      <div className="tabs">
        <div className={`tab ${activeTab === 'raw' ? 'active' : ''}`} onClick={() => setActiveTab('raw')}>
          Original
        </div>
        <div className={`tab ${activeTab === 'corrected' ? 'active' : ''}`} onClick={() => setActiveTab('corrected')}>
          Refined
        </div>
        <div className={`tab ${activeTab === 'summary' ? 'active' : ''}`} onClick={() => setActiveTab('summary')}>
          Executive Summary
        </div>
      </div>

      <div className="text-content">
        {activeTab === 'raw' && (transcript.raw_text || "Original text unavailable.")}
        {activeTab === 'corrected' && (transcript.corrected_text || "Refined text unavailable.")}
        {activeTab === 'summary' && (transcript.summary || "Summary unavailable.")}
      </div>

      {transcript.tags?.length > 0 && (
        <div style={{ marginTop: '5rem', borderTop: '1px solid var(--border-color)', paddingTop: '2rem' }}>
          <div className="meta-bar">
            {transcript.tags.map(tag => <span key={tag} className="tag">#{tag}</span>)}
          </div>
        </div>
      )}
    </div>
  );
}

export default TranscriptDetail;
