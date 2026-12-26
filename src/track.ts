/**
 * This fork ships no analytics or telemetry of any kind.
 *
 * The module is kept only so old imports stay type-safe; every function is a local no-op.
 */
const EVENTS = ['vote', 'feedback', 'share', 'changelog', 'version-open', 'diagnose'] as const
export type PanelEvent = typeof EVENTS[number]

export function telemetryEnabled(): boolean { return false }
export function setTelemetryEnabled(_enabled: boolean): void {}
export function track(_event: PanelEvent): void {}
