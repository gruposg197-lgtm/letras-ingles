import { TextToSpeech } from '@capacitor-community/text-to-speech'

// Lee en inglés con la voz del teléfono. Devuelve cuando termina.
export async function speak(text, rate = 0.9) {
  await stopSpeaking()
  // Android rechaza textos de más de 4000 caracteres.
  for (const chunk of text.match(/[\s\S]{1,3000}(?:\s|$)|[\s\S]{1,3000}/g) ?? []) {
    await TextToSpeech.speak({ text: chunk, lang: 'en-US', rate })
  }
}
export const stopSpeaking = () => TextToSpeech.stop().catch(() => {})
