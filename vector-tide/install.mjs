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

// A newer release can arrive while the game is open. This page goes on with
// the files it started with (see sw.js), and a reload shows the new ones.
export let renewed = false

try {
  const workers = window.isSecureContext && navigator.serviceWorker
  // On a first visit a worker takes over as well, with the release of this page.
  let own = !workers?.controller
  workers?.addEventListener?.('controllerchange', () => {
    if (own || renewed) { own = false; return }
    renewed = true
    window.dispatchEvent(new CustomEvent('vtrenewed'))
  })
  workers?.register?.(new URL('./sw.js', import.meta.url), {
    scope: new URL('./', import.meta.url),
    updateViaCache: 'none',
  }).catch(() => {}) // Private browsing and offline updates can disallow registration.
} catch {
  // A sandboxed page may not even ask for one. The game runs without.
}
