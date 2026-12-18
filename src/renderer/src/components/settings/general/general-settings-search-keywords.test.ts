import { describe, expect, it } from 'vitest'
import { isZcodeCliSetupVisible } from '../agents/launch/zcode-cli-setup-search'
import { isLocalNotificationsPaneVisible } from '../notifications/notifications-search'
import { buildSettingsNavigationMetadata } from '../navigation/useSettingsNavigationMetadata'
import { matchesSettingsSearch } from '../search/settings-search'
import { isUpdateDelaySettingVisible } from '../updates/updates-search'

describe('Settings search visibility', () => {
  it('evaluates update delay visibility consistently for local mode and team policy', () => {
    expect(isUpdateDelaySettingVisible(null, undefined)).toBe(true)
    expect(isUpdateDelaySettingVisible({ automaticUpdateMode: 'off' }, undefined)).toBe(false)
    expect(
      isUpdateDelaySettingVisible({ automaticUpdateMode: 'off' }, { forceUpdates: true })
    ).toBe(true)
    expect(
      isUpdateDelaySettingVisible({ automaticUpdateMode: 'off' }, { updateDelayDays: 3 })
    ).toBe(true)
    expect(
      isUpdateDelaySettingVisible({ automaticUpdateMode: 'auto' }, { disableUpdates: true })
    ).toBe(false)
    expect(
      isUpdateDelaySettingVisible(
        { automaticUpdateMode: 'auto' },
        { disableUpdates: true, minimumVersion: '2.0.0' }
      )
    ).toBe(true)
  })

  it('evaluates ZCode CLI setup visibility for default destination host and WSL vs remote scopes', () => {
    const runtimeEnvironments: Parameters<typeof isZcodeCliSetupVisible>[0]['runtimeEnvironments'] =
      [
        {
          id: 'wsl-ubuntu',
          orcadDeployment: {
            kind: 'wsl',
            distro: 'Ubuntu',
            localPort: 45123,
            remotePort: 45124
          }
        },
        {
          id: 'remote-ssh',
          orcadDeployment: {
            kind: 'ssh',
            sshTargetId: 'ssh-target-1',
            sshTargetGeneration: 1,
            localPort: 45125,
            remotePort: 45126
          }
        }
      ]
    const localHost = { kind: 'local' as const }
    const wslHost = { kind: 'environment' as const, environmentId: 'wsl-ubuntu' }
    const remoteHost = { kind: 'environment' as const, environmentId: 'remote-ssh' }

    // Palette (omitted pickedHost) uses the default destination host.
    expect(
      isZcodeCliSetupVisible({
        isWebClient: false,
        defaultHost: localHost,
        runtimeEnvironments
      })
    ).toBe(true)
    expect(
      isZcodeCliSetupVisible({
        isWebClient: false,
        defaultHost: remoteHost,
        runtimeEnvironments
      })
    ).toBe(false)
    expect(
      isZcodeCliSetupVisible({
        isWebClient: false,
        defaultHost: wslHost,
        runtimeEnvironments
      })
    ).toBe(true)

    // Explicit host selection: WSL uses local account ownership, remote server excludes CLI setup.
    expect(
      isZcodeCliSetupVisible({
        isWebClient: false,
        pickedHost: wslHost,
        defaultHost: localHost,
        runtimeEnvironments
      })
    ).toBe(true)
    expect(
      isZcodeCliSetupVisible({
        isWebClient: false,
        pickedHost: remoteHost,
        defaultHost: localHost,
        runtimeEnvironments
      })
    ).toBe(false)
    expect(
      isZcodeCliSetupVisible({
        isWebClient: false,
        pickedHost: localHost,
        defaultHost: remoteHost,
        runtimeEnvironments
      })
    ).toBe(true)

    // Web clients never show local ZCode CLI setup.
    expect(
      isZcodeCliSetupVisible({
        isWebClient: true,
        pickedHost: localHost,
        defaultHost: localHost,
        runtimeEnvironments
      })
    ).toBe(false)
    expect(
      isZcodeCliSetupVisible({
        isWebClient: true,
        pickedHost: wslHost,
        defaultHost: wslHost,
        runtimeEnvironments
      })
    ).toBe(false)
  })

  it('excludes local-only notification search entries on remote host scopes', () => {
    const localHost = { kind: 'local' as const }
    const remoteHost = { kind: 'environment' as const, environmentId: 'remote-ssh' }

    const remoteNotificationsEntries =
      buildSettingsNavigationMetadata({
        isMac: true,
        isWindows: false,
        isWebClient: false,
        repos: [],
        showLocalNotifications: isLocalNotificationsPaneVisible({
          isWebClient: false,
          pickedHost: remoteHost,
          defaultHost: localHost
        })
      }).find((section) => section.id === 'notifications')?.searchEntries ?? []

    expect(matchesSettingsSearch('hidden workspaces', remoteNotificationsEntries)).toBe(false)
    expect(matchesSettingsSearch('Terminal bell', remoteNotificationsEntries)).toBe(true)

    const localNotificationsEntries =
      buildSettingsNavigationMetadata({
        isMac: true,
        isWindows: false,
        isWebClient: false,
        repos: [],
        showLocalNotifications: isLocalNotificationsPaneVisible({
          isWebClient: false,
          pickedHost: localHost,
          defaultHost: remoteHost
        })
      }).find((section) => section.id === 'notifications')?.searchEntries ?? []

    expect(matchesSettingsSearch('hidden workspaces', localNotificationsEntries)).toBe(true)
  })
})
