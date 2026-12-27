import { Capacitor, registerPlugin } from '@capacitor/core'

const GoogleAuth = registerPlugin('GoogleAuth')

export async function signIn() {
  if (!Capacitor.isNativePlatform()) throw new Error('El inicio de sesión solo funciona en el teléfono.')
  const { accessToken } = await GoogleAuth.signIn()
  return accessToken
}
