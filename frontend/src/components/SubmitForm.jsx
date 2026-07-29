import { useState } from 'react';
import { API_BASE_URL } from '../config';

export default function SubmitForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [text, setText] = useState('');
  const [rating, setRating] = useState(5);
  const [photoUrl, setPhotoUrl] = useState('');
  const [photoFile, setPhotoFile] = useState(null);
  
  const [status, setStatus] = useState({ loading: false, error: '', success: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ loading: true, error: '', success: '' });

    if (!name || !email || !text) {
      setStatus({ loading: false, error: 'Please fill in all required fields.', success: '' });
      return;
    }

    try {
      const formData = new FormData();
      formData.append('name', name);
      formData.append('email', email);
      formData.append('company', company);
      formData.append('text', text);
      formData.append('rating', rating);
      formData.append('photo_url_input', photoUrl);
      if (photoFile) {
        formData.append('photo', photoFile);
      }

      const res = await fetch(`${API_BASE_URL}/api/testimonials`, {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit testimonial');
      }

      setStatus({ loading: false, error: '', success: 'Thank you! Your testimonial has been submitted for review.' });
      setName('');
      setEmail('');
      setCompany('');
      setText('');
      setRating(5);
      setPhotoUrl('');
      setPhotoFile(null);
    } catch (err) {
      setStatus({ loading: false, error: err.message, success: '' });
    }
  };

  return (
    <div className="card form-container">
      <h2>Submit Your Testimonial</h2>
      <p className="subtitle">We value your feedback! Share your experience with our platform.</p>

      {status.error && <div className="alert alert-error">{status.error}</div>}
      {status.success && <div className="alert alert-success">{status.success}</div>}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Full Name *</label>
          <input 
            type="text" 
            placeholder="John Doe" 
            value={name} 
            onChange={(e) => setName(e.target.value)} 
            required 
          />
        </div>

        <div className="form-group">
          <label>Email Address *</label>
          <input 
            type="email" 
            placeholder="john@example.com" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
            required 
          />
        </div>

        <div className="form-group">
          <label>Company / Organization (Optional)</label>
          <input 
            type="text" 
            placeholder="Acme Corp" 
            value={company} 
            onChange={(e) => setCompany(e.target.value)} 
          />
        </div>

        <div className="form-group">
          <label>Star Rating *</label>
          <div className="star-rating-selector">
            {[1, 2, 3, 4, 5].map((star) => (
              <span 
                key={star} 
                className={`star ${star <= rating ? 'selected' : ''}`}
                onClick={() => setRating(star)}
              >
                ★
              </span>
            ))}
          </div>
        </div>

        <div className="form-group">
          <label>Testimonial Text *</label>
          <textarea 
            rows="4" 
            placeholder="Write your detailed feedback here..." 
            value={text} 
            onChange={(e) => setText(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label>Upload Photo (Optional)</label>
          <input 
            type="file" 
            accept="image/*" 
            onChange={(e) => setPhotoFile(e.target.files[0])} 
          />
        </div>

        <div className="form-group">
          <label>Or Photo URL (Optional)</label>
          <input 
            type="url" 
            placeholder="https://example.com/avatar.jpg" 
            value={photoUrl} 
            onChange={(e) => setPhotoUrl(e.target.value)} 
          />
        </div>

        <button type="submit" disabled={status.loading} className="btn primary-btn">
          {status.loading ? 'Submitting...' : 'Submit Testimonial'}
        </button>
      </form>
    </div>
  );
}
