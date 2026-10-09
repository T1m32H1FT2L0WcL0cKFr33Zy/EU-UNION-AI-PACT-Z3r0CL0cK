// Stub for three/tsl — provides no-op shims for all symbols used by three-globe
const noop = () => ({})
const noopFn = () => noop

export const Fn           = (cb) => { try { return cb() } catch { return noop } }
export const If           = () => ({})
export const uniform      = (v) => ({ value: v })
export const storage      = () => ({})
export const float        = (v) => ({ value: v })
export const instanceIndex = 0
export const Loop         = () => ({})
export const sqrt         = (v) => v
export const sin          = (v) => v
export const cos          = (v) => v
export const asin         = (v) => v
export const exp          = (v) => v
export const negate       = (v) => v

export default {}
