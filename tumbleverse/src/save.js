const key = 'tumbleverse.starfall.v1'

export function readSave() {
  let raw
  try { raw = JSON.parse(localStorage.getItem(key)) } catch {}
  const medals = {}
  for (const [id, value] of Object.entries(raw?.medals || {})) {
    if (/^(\d{1,2}|\d{4}-\d\d-\d\d)$/.test(id) && [1, 2].includes(value)) medals[id] = value
  }
  return { medals, sound: raw?.sound !== false, last: Number.isInteger(raw?.last) ? raw.last : 0 }
}
export function storeSave(save) {
  const other = readSave()
  for (const [id, medal] of Object.entries(other.medals)) {
    save.medals[id] = Math.max(medal, save.medals[id] || 0)
  }
  try { localStorage.setItem(key, JSON.stringify(save)) } catch {}
}
