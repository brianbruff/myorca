import type { CommandSpec } from '../discovery/command-spec'
import { LOCAL_COMMAND_FLAGS } from '../arguments/args'

export const WINDOW_COMMAND_SPECS: CommandSpec[] = [
  {
    path: ['window', 'list'],
    summary: 'List open Myorca desktop windows',
    usage: 'myorca window list [--json]',
    allowedFlags: [...LOCAL_COMMAND_FLAGS],
    notes: [
      'Lists the main window and any popped-out project, bot, workspace or tab windows, along with focus and claim metadata.'
    ],
    examples: ['myorca window list', 'myorca window list --json']
  },
  {
    path: ['window', 'focus'],
    summary: 'Focus a Myorca desktop window (or reopen the main window)',
    usage: 'myorca window focus <window> [--json]',
    allowedFlags: [...LOCAL_COMMAND_FLAGS, 'window'],
    positionalArgs: ['window'],
    notes: [
      'Accepts "main", a window key (or unique prefix), or a unique window title from `myorca window list`.'
    ],
    examples: [
      'myorca window focus main',
      'myorca window focus acme-api',
      'myorca window focus <key>'
    ]
  },
  {
    path: ['tab', 'move'],
    summary:
      'Move a workspace tab to a window of its own, another window of its workspace, or back',
    usage:
      'myorca tab move --tab <id> (--new-window | --window <window> | --back) [--focus] [--json]',
    allowedFlags: [...LOCAL_COMMAND_FLAGS, 'tab', 'new-window', 'window', 'back', 'focus'],
    booleanFlags: ['new-window', 'back', 'focus'],
    valueFlags: ['tab'],
    notes: [
      "Moves a workspace tab (terminal, editor, chat), not a browser page. --tab takes the `tab <id>` shown by `myorca terminal list`, or the id from the tab menu's Copy Tab ID.",
      '--window accepts a window key, a unique key prefix or a unique title from `myorca window list`; it must be the workspace window or one of its tab windows. --back returns the tab to its workspace window.',
      'The tab moves without raising any window; --focus brings its new window forward.'
    ],
    examples: [
      'myorca tab move --tab <id> --new-window',
      'myorca tab move --tab <id> --window <key>',
      'myorca tab move --tab <id> --back'
    ]
  }
]
