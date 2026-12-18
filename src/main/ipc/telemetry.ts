import { ipcMain } from 'electron'
import type { BrowserExtensionsBannerAssignmentReply } from '../../shared/browser/extensions/browser-extensions-banner'
import type { TelemetryConsentState } from '../../shared/telemetry/telemetry-consent-types'

export function registerTelemetryHandlers(): void {
  ipcMain.handle('telemetry:track', () => false)
  ipcMain.handle('telemetry:setOptIn', () => undefined)
  ipcMain.handle('telemetry:acknowledgeBanner', () => undefined)
  ipcMain.handle('telemetry:getConsentState', (): TelemetryConsentState => ({
    effective: 'disabled',
    reason: 'orca_disabled'
  }))
  ipcMain.handle(
    'telemetry:assignBrowserExtensionsBanner',
    (): BrowserExtensionsBannerAssignmentReply => ({
      status: 'not_enrolled'
    })
  )
}
