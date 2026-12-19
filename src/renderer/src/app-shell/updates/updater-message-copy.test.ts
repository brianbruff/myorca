import { describe, expect, it } from 'vitest'
import {
  UPDATER_FAILURE_COPY,
  updaterCodedMessage,
  type UpdaterFailureCode
} from '../../../../shared/updater/updater-failure-copy'
import { updaterMessageText } from './updater-message-copy'

// The English hosts sent before these sentences had codes; older clients still show it.
const SENT_ENGLISH: [UpdaterFailureCode, string][] = [
  [
    'restartToInstallFailedMac',
    'Could not restart to install the update. Quit and reopen Myorca, then try again.'
  ],
  ['installerStartFailed', 'Could not start the update installer. Myorca remains open.'],
  [
    'runningInstancesCheckFailed',
    'Could not check for other running Myorca instances. Myorca remains open. Try again. If the check keeps failing, close the other Myorca instances and background myorca serve servers, then quit Myorca to let the update install on exit. Reopen Myorca afterwards.'
  ],
  [
    'serveRestartPrepareFailed',
    'Could not prepare the supervised server restart. Myorca remains running.'
  ],
  [
    'serveNotSupervised',
    'This myorca serve process was not started by an update-capable supervisor. Keep it running and update Myorca through its service manager.'
  ],
  [
    'serveUpdateIncomplete',
    'The server update did not complete: Could not invoke the native updater.'
  ]
]

const REASON = { reason: 'Could not invoke the native updater.' }

describe('updater install and serve failure codes', () => {
  it.each(SENT_ENGLISH)('%s keeps the English hosts sent', (code, english) => {
    const coded = updaterCodedMessage(code, REASON)
    expect(coded.message).toBe(english)
    expect(coded.messageCode).toBe(code)
    expect(updaterMessageText(coded)).toBe(english)
  })

  it('keeps the host English for an older host, an unknown code, or a missing reason', () => {
    const message = UPDATER_FAILURE_COPY.installerStartFailed
    expect(updaterMessageText({ message })).toBe(message)
    expect(updaterMessageText({ message, messageCode: 'newerHostCode' })).toBe(message)
    expect(
      updaterMessageText({
        message: 'The server update did not complete: x',
        messageCode: 'serveUpdateIncomplete'
      })
    ).toBe('The server update did not complete: x')
  })
})
