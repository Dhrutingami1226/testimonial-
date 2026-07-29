const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}
app.use('/uploads', express.static(uploadsDir));

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});
const upload = multer({ storage });

const db = new sqlite3.Database('./database.db', (err) => {
  if (err) {
    console.error(err.message);
  } else {
    console.log('Connected to SQLite database.');
  }
});

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS testimonials (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      company TEXT,
      text TEXT NOT NULL,
      rating INTEGER NOT NULL,
      photo_url TEXT,
      status TEXT DEFAULT 'pending',
      sentiment TEXT,
      summary TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
});

function analyzeSentimentAndSummarize(text) {
  const lowerText = text.toLowerCase();
  const positiveWords = ['great', 'amazing', 'excellent', 'awesome', 'love', 'good', 'best', 'happy', 'fantastic', 'helpful'];
  const negativeWords = ['bad', 'terrible', 'worst', 'horrible', 'poor', 'hate', 'slow', 'useless', 'disappointed'];

  let posScore = 0;
  let negScore = 0;

  positiveWords.forEach(w => {
    if (lowerText.includes(w)) posScore++;
  });

  negativeWords.forEach(w => {
    if (lowerText.includes(w)) negScore++;
  });

  let sentiment = 'Neutral';
  if (posScore > negScore) {
    sentiment = 'Positive';
  } else if (negScore > posScore) {
    sentiment = 'Negative';
  }

  let summary = text;
  if (text.length > 60) {
    summary = text.substring(0, 57) + '...';
  }

  return { sentiment, summary };
}

app.post('/api/testimonials', upload.single('photo'), (req, res) => {
  const { name, email, company, text, rating, photo_url_input } = req.body;
  const numRating = parseInt(rating, 10);

  if (!name || !email || !text || isNaN(numRating)) {
    return res.status(400).json({ error: 'Name, email, text, and valid star rating are required.' });
  }

  const cleanText = text.trim();
  if (cleanText.length < 10) {
    return res.status(400).json({ error: 'Junk submission: Testimonial text must be at least 10 characters long.' });
  }

  const spamKeywords = ['buy cheap pills', 'win casino', 'free money', 'crypto bot', 'viagra', 'claim prize'];
  const lowerText = cleanText.toLowerCase();
  for (let kw of spamKeywords) {
    if (lowerText.includes(kw)) {
      return res.status(400).json({ error: 'Junk or spam submission detected.' });
    }
  }

  db.get(
    `SELECT id FROM testimonials WHERE email = ? AND text = ?`,
    [email.trim(), cleanText],
    (err, row) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      if (row) {
        return res.status(400).json({ error: 'Duplicate submission detected from this email.' });
      }

      let finalPhotoUrl = '';
      if (req.file) {
        const baseUrl = process.env.BACKEND_URL || (req.protocol + '://' + req.get('host'));
        finalPhotoUrl = baseUrl + '/uploads/' + req.file.filename;
      } else if (photo_url_input && photo_url_input.trim() !== '') {
        finalPhotoUrl = photo_url_input.trim();
      }

      const { sentiment, summary } = analyzeSentimentAndSummarize(cleanText);

      const stmt = db.prepare(`
        INSERT INTO testimonials (name, email, company, text, rating, photo_url, status, sentiment, summary)
        VALUES (?, ?, ?, ?, ?, ?, 'pending', ?, ?)
      `);

      stmt.run([name.trim(), email.trim(), company ? company.trim() : '', cleanText, numRating, finalPhotoUrl, sentiment, summary], function (err) {
        if (err) {
          return res.status(500).json({ error: err.message });
        }
        res.status(201).json({
          message: 'Testimonial submitted successfully!',
          testimonialId: this.lastID
        });
      });
    }
  );
});

app.get('/api/testimonials', (req, res) => {
  const status = req.query.status || 'all';
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 6;
  const offset = (page - 1) * limit;

  let countQuery = `SELECT COUNT(*) as total FROM testimonials`;
  let selectQuery = `SELECT * FROM testimonials`;
  let params = [];

  if (status !== 'all') {
    countQuery += ` WHERE status = ?`;
    selectQuery += ` WHERE status = ?`;
    params.push(status);
  }

  selectQuery += ` ORDER BY created_at DESC LIMIT ? OFFSET ?`;

  db.get(countQuery, params, (err, countResult) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    const selectParams = [...params, limit, offset];
    db.all(selectQuery, selectParams, (err, rows) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({
        total: countResult.total,
        page,
        limit,
        totalPages: Math.ceil(countResult.total / limit) || 1,
        testimonials: rows
      });
    });
  });
});

app.get('/api/testimonials/approved', (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 6;
  const offset = (page - 1) * limit;

  db.get(`SELECT COUNT(*) as total FROM testimonials WHERE status = 'approved'`, (err, countResult) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    db.all(
      `SELECT id, name, company, text, rating, photo_url, created_at FROM testimonials WHERE status = 'approved' ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [limit, offset],
      (err, rows) => {
        if (err) {
          return res.status(500).json({ error: err.message });
        }
        res.json({
          total: countResult.total,
          page,
          limit,
          totalPages: Math.ceil(countResult.total / limit) || 1,
          testimonials: rows
        });
      }
    );
  });
});

app.patch('/api/testimonials/:id/status', (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!['approved', 'rejected', 'pending'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status value.' });
  }

  db.run(`UPDATE testimonials SET status = ? WHERE id = ?`, [status, id], function (err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Testimonial not found.' });
    }
    res.json({ message: `Testimonial status updated to ${status}` });
  });
});

app.get('/api/widget.js', (req, res) => {
  res.setHeader('Content-Type', 'application/javascript');
  const widgetScript = `
(function() {
  const scriptTag = document.currentScript || Array.from(document.querySelectorAll('script')).find(s => s.src.includes('/api/widget.js'));
  const accentColor = (scriptTag && scriptTag.getAttribute('data-color')) || '#4f46e5';
  const apiOrigin = scriptTag ? new URL(scriptTag.src).origin : '';

  const container = document.getElementById('testimonial-widget') || document.body;

  const wrapper = document.createElement('div');
  wrapper.className = 'tw-container';
  wrapper.style.fontFamily = 'system-ui, -apple-system, sans-serif';
  wrapper.style.margin = '20px 0';
  wrapper.style.padding = '16px';
  wrapper.style.border = '1px solid #e5e7eb';
  wrapper.style.borderRadius = '12px';
  wrapper.style.backgroundColor = '#ffffff';
  wrapper.style.boxShadow = '0 4px 12px rgba(0,0,0,0.05)';

  wrapper.innerHTML = '<h3 style="margin: 0 0 12px 0; font-size: 18px; color: ' + accentColor + ';">What Customers Say</h3><div id="tw-list" style="display: grid; gap: 12px;">Loading...</div>';

  container.appendChild(wrapper);

  fetch(apiOrigin + '/api/testimonials/approved?limit=5')
    .then(res => res.json())
    .then(data => {
      const listEl = wrapper.querySelector('#tw-list');
      if (!data.testimonials || data.testimonials.length === 0) {
        listEl.innerHTML = '<p style="color: #6b7280; font-size: 14px;">No testimonials yet.</p>';
        return;
      }

      listEl.innerHTML = data.testimonials.map(item => {
        const stars = '★'.repeat(item.rating) + '☆'.repeat(5 - item.rating);
        const avatar = item.photo_url 
          ? '<img src="' + item.photo_url + '" style="width: 36px; height: 36px; border-radius: 50%; object-fit: cover;" />'
          : '<div style="width: 36px; height: 36px; border-radius: 50%; background-color: ' + accentColor + '; color: #fff; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 14px;">' + item.name.charAt(0).toUpperCase() + '</div>';

        return '<div style="padding: 12px; background: #f9fafb; border-left: 4px solid ' + accentColor + '; border-radius: 6px;">' +
          '<div style="display: flex; align-items: center; gap: 10px; margin-bottom: 6px;">' +
            avatar +
            '<div>' +
              '<div style="font-weight: 600; font-size: 14px; color: #111827;">' + item.name + '</div>' +
              (item.company ? '<div style="font-size: 12px; color: #6b7280;">' + item.company + '</div>' : '') +
            '</div>' +
          '</div>' +
          '<div style="color: #f59e0b; font-size: 14px; margin-bottom: 4px;">' + stars + '</div>' +
          '<p style="margin: 0; font-size: 13px; color: #374151; line-height: 1.4;">' + item.text + '</p>' +
        '</div>';
      }).join('');
    })
    .catch(err => {
      const listEl = wrapper.querySelector('#tw-list');
      listEl.innerHTML = '<p style="color: #ef4444; font-size: 13px;">Failed to load testimonials.</p>';
    });
})();
  `;
  res.send(widgetScript);
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
