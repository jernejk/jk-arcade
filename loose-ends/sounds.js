// What you hear. Filled in later: every name is asked for with `hear.name(details)`.
export const hear = new Proxy({}, {get: () => () => {}});
export const music = new Proxy({}, {get: () => () => {}});
export const sound = {turn() {}, unlock() {}};
export const loadSounds = async () => {};
