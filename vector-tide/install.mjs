// The menu decides when to offer installation. Each prompt works only once.
let offer = null

window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault()
  offer = event
  window.dispatchEvent(new CustomEvent('vtinstall'))
})
window.addEventListener('appinstalled', () => { offer = null })

export async function install() {
  if (!offer) return false
  const intent = offer
  offer = null
  try {
    await intent.prompt()
    return true  // The prompt was shown, even if the player dismissed it.
  } catch {
    return false
  }
}

if ('serviceWorker' in navigator && window.isSecureContext) {
  navigator.serviceWorker.register(new URL('./sw.js', import.meta.url), {
    scope: new URL('./', import.meta.url),
    updateViaCache: 'none',
  }).catch(() => {}) // Private browsing and offline updates can disallow registration.
}
