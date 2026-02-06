const googleTTS = require('google-tts-api');
const admin = require('firebase-admin');
const { v4: uuidv4 } = require('uuid');

/**
 * Service to handle text-to-speech operations
 */
class TTSService {
  /**
   * Get supported voices (This is a static list as google-tts-api doesn't verify them)
   * We will include some common language codes/accents.
   */
  getVoices() {
    return [
      { code: 'en', name: 'English (US)', lang: 'en-US' },
      { code: 'en-GB', name: 'English (UK)', lang: 'en-GB' },
      { code: 'en-AU', name: 'English (Australia)', lang: 'en-AU' },
      { code: 'es', name: 'Spanish', lang: 'es-ES' },
      { code: 'fr', name: 'French', lang: 'fr-FR' },
      { code: 'de', name: 'German', lang: 'de-DE' },
      { code: 'it', name: 'Italian', lang: 'it-IT' },
      { code: 'hi', name: 'Hindi', lang: 'hi-IN' },
      { code: 'ml', name: 'Malayalam', lang: 'ml-IN' },
      { code: 'ja', name: 'Japanese', lang: 'ja-JP' },
    ];
  }

  /**
   * Convert text to audio data (base64)
   * @param {string} text - Text to speak
   * @param {string} lang - Language code (default: 'en')
   * @returns {Promise<Array<{url: string, shortText: string}>>} List of audio data URLs
   */
  async getAudioUrls(text, lang = 'en') {
    if (!text || text.trim().length === 0) {
      throw new Error('Text is required');
    }

    try {
      // getAllAudioBase64 handles splitting text and fetching the audio content
      const results = await googleTTS.getAllAudioBase64(text, {
        lang: lang,
        slow: false,
        host: 'https://translate.google.com',
        timeout: 10000,
      });

      // Transform to data URLs directly for the frontend
      return results.map((item) => ({
        url: `data:audio/mp3;base64,${item.base64}`,
        shortText: item.shortText,
      }));
    } catch (error) {
      console.error('Error generating TTS:', error);
      throw new Error('Failed to generate audio');
    }
  }

  /**
   * 1. Gets audio from Google
   * 2. Uploads to Firebase Storage
   * 3. Returns a Long-Lived Download URL
   */
  async generateAndUpload(text, lang = 'en') {
    if (!text) throw new Error('Text is required');

    try {
      // Step A: Get Audio Base64 from Google
      const results = await googleTTS.getAllAudioBase64(text, {
        lang: lang,
        slow: false,
        host: 'https://translate.google.com',
        timeout: 10000,
      });

      // (For this test, we only take the first part of the audio)
      const buffer = Buffer.from(results[0].base64, 'base64');

      // Step B: Prepare Upload
      const bucket = admin.storage().bucket();
      const fileName = `tts_broadcasts/${uuidv4()}.mp3`;
      const file = bucket.file(fileName);

      // Step C: Upload
      await file.save(buffer, {
        metadata: { contentType: 'audio/mpeg' },
      });

      // Step D: Generate a Signed URL (Valid for 1 year)
      // This avoids needing complex public security rules for now
      const [url] = await file.getSignedUrl({
        action: 'read',
        expires: Date.now() + 1000 * 60 * 60 * 24 * 365,
      });

      return { url, shortText: results[0].shortText };
    } catch (error) {
      console.error('TTS Upload Error:', error);
      throw error;
    }
  }
}

module.exports = new TTSService();
