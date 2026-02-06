const express = require('express');
const router = express.Router();
const ttsController = require('../controllers/ttsController');

router.get('/voices', ttsController.getVoices);
router.post('/speak', (req, res) => ttsController.speak(req, res));
router.post('/broadcast-audio', (req, res) =>
  ttsController.broadcastAudio(req, res),
);

module.exports = router;