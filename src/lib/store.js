import { useSyncExternalStore } from 'react'

// Tiny external store: active chapter + intro state, shared across nav widgets.
const state = { active: 'top', introDone: false, menuOpen: false }
const subs = new Set()

export function setStore(patch) {
  let changed = false
  for (const k in patch) if (state[k] !== patch[k]) { state[k] = patch[k]; changed = true }
  if (changed) subs.forEach((fn) => fn())
}
export const getStore = () => state

export function useStore(selector) {
  return useSyncExternalStore(
    (fn) => { subs.add(fn); return () => subs.delete(fn) },
    () => selector(state),
    () => selector(state),
  )
}
