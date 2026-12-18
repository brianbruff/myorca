import { describe, expect, it } from 'vitest'
import { formatCliUserFacingDetail } from './cli-user-facing-detail'

describe('formatCliUserFacingDetail', () => {
  it('formats server-managed, AppImage, and WSL status details in English', () => {
    expect(
      formatCliUserFacingDetail(
        'CLI registration is managed on the myorca server, not in the web browser.'
      )
    ).toBe('CLI registration is managed on the myorca server, not in the web browser.')
    expect(
      formatCliUserFacingDetail(
        '/usr/local/bin/orca does not point to the current Orca AppImage payload.'
      )
    ).toBe('/usr/local/bin/orca does not point to the current myorca AppImage payload.')
    expect(
      formatCliUserFacingDetail(
        'Ubuntu is no longer an installed WSL distro, so nothing is registered in it.'
      )
    ).toBe('Ubuntu is no longer an installed WSL distro, so nothing is registered in it.')
    expect(
      formatCliUserFacingDetail(
        'WSL (Ubuntu) did not respond in time. It may still be starting; refresh to try again.'
      )
    ).toBe('WSL (Ubuntu) did not respond in time. It may still be starting; refresh to try again.')
    expect(
      formatCliUserFacingDetail(
        "Error invoking remote method 'cli:installWsl': WslCliUnreachableError: WSL (Ubuntu) did not respond in time. It may still be starting; try again."
      )
    ).toBe('WSL (Ubuntu) did not respond in time. It may still be starting; try again.')
    expect(formatCliUserFacingDetail('Unknown CLI status detail')).toBe('Unknown CLI status detail')
  })
})
