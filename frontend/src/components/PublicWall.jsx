import { useState, useEffect } from 'react';
import { API_BASE_URL } from '../config';

export default function PublicWall() {
  const [data, setData] = useState({ testimonials: [], totalPages: 1, total: 0 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchWallTestimonials = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API_BASE_URL}/api/testimonials/approved?page=${page}&limit=6`);
      const result = await res.json();
      if (!res.ok) {
        throw new Error(result.error || 'Failed to load public wall');
      }
      setData(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWallTestimonials();
  }, [page]);

  return (
    <div className="wall-container">
      <div className="wall-header">
        <h2>Customer Testimonials</h2>
        <p className="subtitle">See what happy customers are saying about us.</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="loading-state">Loading customer stories...</div>
      ) : data.testimonials.length === 0 ? (
        <div className="empty-state">No approved testimonials to display yet!</div>
      ) : (
        <>
          <div className="wall-grid">
            {data.testimonials.map((item) => (
              <div key={item.id} className="wall-card">
                <div className="wall-card-rating">
                  {'★'.repeat(item.rating)}{'☆'.repeat(5 - item.rating)}
                </div>
                <p className="wall-card-text">"{item.text}"</p>
                <div className="wall-card-user">
                  {item.photo_url ? (
                    <img src={item.photo_url} alt={item.name} className="avatar-img" />
                  ) : (
                    <div className="avatar-placeholder">{item.name.charAt(0).toUpperCase()}</div>
                  )}
                  <div>
                    <div className="user-name">{item.name}</div>
                    {item.company && <div className="user-company">{item.company}</div>}
                  </div>
                </div>
              </div>
            ))}
          </div>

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
        </>
      )}
    </div>
  );
}
