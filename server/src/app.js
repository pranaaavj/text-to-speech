const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const ttsRoutes = require('./routes/ttsRoutes');
const admin = require('firebase-admin');
const serviceAccount = require('./serviceAccountKey.json');

dotenv.config();

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    // REPLACE THIS with your actual bucket name from Firebase Console > Storage
    storageBucket: 'damndare-22b86.firebasestorage.app',
  });
}

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api', ttsRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date() });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
