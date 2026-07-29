import { useState, useEffect } from 'react';
import { API_BASE_URL } from '../config';

export default function AdminDashboard() {
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ testimonials: [], totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchTestimonials = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API_BASE_URL}/api/testimonials?status=${filter}&page=${page}&limit=5`);
      const result = await res.json();
      if (!res.ok) {
        throw new Error(result.error || 'Failed to load submissions');
      }
      setData(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTestimonials();
  }, [filter, page]);

  const handleStatusUpdate = async (id, newStatus) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/testimonials/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) {
        throw new Error('Failed to update status');
      }
      fetchTestimonials();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="card dashboard-container">
      <h2>Moderation Dashboard</h2>
      <p className="subtitle">Review, approve, or reject customer submissions.</p>

      <div className="dashboard-controls">
        <div className="filter-tabs">
          {['all', 'pending', 'approved', 'rejected'].map((tab) => (
            <button
              key={tab}
              className={`tab-btn ${filter === tab ? 'active' : ''}`}
              onClick={() => { setFilter(tab); setPage(1); }}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="loading-state">Loading submissions...</div>
      ) : data.testimonials.length === 0 ? (
        <div className="empty-state">No testimonials found in this view.</div>
      ) : (
        <div className="testimonials-list">
          {data.testimonials.map((item) => (
            <div key={item.id} className="admin-item-card">
              <div className="admin-card-header">
                <div className="user-info">
                  {item.photo_url ? (
                    <img src={item.photo_url} alt={item.name} className="avatar-img" />
                  ) : (
                    <div className="avatar-placeholder">{item.name.charAt(0).toUpperCase()}</div>
                  )}
                  <div>
                    <h3 className="user-name">{item.name}</h3>
                    <p className="user-email">{item.email} {item.company ? `(${item.company})` : ''}</p>
                  </div>
                </div>
                <div className="header-badges">
                  <span className={`status-badge status-${item.status}`}>{item.status}</span>
                  {item.sentiment && (
                    <span className={`sentiment-badge sentiment-${item.sentiment.toLowerCase()}`}>
                      AI Tag: {item.sentiment}
                    </span>
                  )}
                </div>
              </div>

              <div className="star-rating">
                {'★'.repeat(item.rating)}{'☆'.repeat(5 - item.rating)}
              </div>

              <p className="testimonial-body">"{item.text}"</p>

              {item.summary && (
                <div className="ai-summary-box">
                  <strong>AI Summary:</strong> {item.summary}
                </div>
              )}

              <div className="admin-card-footer">
                <span className="timestamp">{new Date(item.created_at).toLocaleString()}</span>
                <div className="action-buttons">
                  {item.status !== 'approved' && (
                    <button
                      className="btn approve-btn"
                      onClick={() => handleStatusUpdate(item.id, 'approved')}
                    >
                      Approve
                    </button>
                  )}
                  {item.status !== 'rejected' && (
                    <button
                      className="btn reject-btn"
                      onClick={() => handleStatusUpdate(item.id, 'rejected')}
                    >
                      Reject
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {data.totalPages > 1 && (
        <div className="pagination">
          <button 
            disabled={page === 1} 
            onClick={() => setPage((p) => p - 1)}
            className="btn pagination-btn"
          >
            Previous
          </button>
          <span>Page {page} of {data.totalPages}</span>
          <button 
            disabled={page === data.totalPages} 
            onClick={() => setPage((p) => p + 1)}
            className="btn pagination-btn"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
