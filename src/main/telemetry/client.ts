import type { EventName, EventProps } from '../../shared/telemetry/telemetry-event-classification'
import type { Store } from '../persistence/loading-store/store'
import { setRolloutInstallId } from '../updater/rollout/rollout-flags'

let storeRef: Store | null = null

export function initTelemetry(store: Store): void {
  storeRef = store
  // Update rollouts still use the existing install ID locally.
  setRolloutInstallId(store.getSettings().telemetry?.installId ?? null)
}

export const isTelemetryInitialized = (): boolean => storeRef !== null
export const telemetrySettings = () => storeRef?.getSettings().telemetry
export const isTelemetryEnabled = (): boolean => false

export function track<N extends EventName>(_name: N, _props: EventProps<N>): boolean {
  return false
}

export function onTelemetryAvailable(_listener: () => void): () => void {
  return () => undefined
}

export async function shutdownTelemetry(): Promise<void> {
  storeRef = null
}
