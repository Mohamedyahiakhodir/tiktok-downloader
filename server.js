const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');
// Use dynamic import to support CommonJS with node-fetch v3
const fetchFn = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));

const app = express();
const PORT = process.env.PORT || 3000;
const __root = __dirname;

app.use(express.static(path.join(__root, 'public')));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.post('/download', async (req, res) => {
  try {
    const url = (req.body.url || '').trim();
    if (!url) return res.status(400).json({ success: false, error: 'No URL provided' });

    const api = `https://www.tikwm.com/api/?url=${encodeURIComponent(url)}`;
    const r = await fetchFn(api, { headers: { 'User-Agent': 'Mozilla/5.0' } });
    const data = await r.json();

    if (data && data.data && data.data.play) {
      return res.json({ success: true, videoUrl: data.data.play });
    }
    return res.status(404).json({ success: false, error: 'Video not found' });
  } catch (e) {
    return res.status(500).json({ success: false, error: e.message });
  }
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__root, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
