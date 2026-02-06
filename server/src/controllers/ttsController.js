const ttsService = require('../services/ttsService');
const admin = require('firebase-admin');

class TTSController {
  /**
   * Get list of available voices
   */
  getVoices(req, res) {
    try {
      const voices = ttsService.getVoices();
      res.json({ success: true, data: voices });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  /**`
   * Convert text to speech
   */
  async speak(req, res) {
    try {
      const { text, lang } = req.body;

      if (!text) {
        return res
          .status(400)
          .json({ success: false, error: 'Text is required' });
      }

      const audioData = await ttsService.getAudioUrls(text, lang);
      console.log(audioData);
      res.json({ success: true, data: audioData });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  /**
   * POST /broadcast-audio
   * Body: { "text": "Hello Team", "lang": "en" }
   */
  async broadcastAudio(req, res) {
    try {
      const { text, lang } = req.body;

      if (!text) {
        return res
          .status(400)
          .json({ success: false, error: 'Text is required' });
      }

      console.log(`Creating broadcast for: "${text}"`);

      // 1. Generate & Upload
      const audioData = await ttsService.generateAndUpload(text, lang);

      // 2. Construct Payload for 'all_devices' Topic
      const message = {
        topic: 'all_devices', // <--- This sends to everyone!
        data: {
          type: 'booking_alert',
          audio_url: audioData.url,
          booking_text: text,
          click_action: 'FLUTTER_NOTIFICATION_CLICK',
        },
        // Priorities for background wake-up
        android: { priority: 'high' },
        apns: {
          payload: {
            aps: { contentAvailable: true },
          },
        },
      };

      // 3. Send via Firebase Messaging
      const response = await admin.messaging().send(message);

      console.log('Successfully broadcasted:', response);

      res.json({
        success: true,
        messageId: response,
        audioUrl: audioData.url,
      });
    } catch (error) {
      console.error('Broadcast failed:', error);
      res.status(500).json({ success: false, error: error.message });
    }
  }
}

module.exports = new TTSController();
