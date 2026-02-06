const googleTTS = require('google-tts-api');

try {
  const url = googleTTS.getAudioUrl('Hello world', {
    lang: 'en',
    slow: false,
    host: 'https://translate.google.com',
  });
  console.log('Generated URL:', url);
} catch (e) {
  console.error(e);
}
