import type { CommandSpec } from '../discovery/command-spec'
import { CLI_GLOBAL_FLAGS as GLOBAL_FLAGS } from '../../shared/cli/cli-argument-boundary'

// Separate from `orca account` (agent accounts): this is the host's own Orca account.
export const AUTH_COMMAND_SPECS: CommandSpec[] = [
  {
    path: ['auth', 'login'],
    summary: "Sign this host's Myorca in to your Myorca account",
    usage: 'myorca auth login [--org <id|name>] [--switch] [--json]',
    allowedFlags: [...GLOBAL_FLAGS, 'org', 'switch'],
    notes: [
      'Prints a link to open in any browser, and a code. Sign in there, check the page shows the same code, and approve; nothing is pasted back.',
      'The running Myorca on this host keeps the sign-in; this command never writes it. Start Myorca on this host first.',
      '--switch replaces an account that is already signed in. --org picks the organization when you belong to more than one.'
    ],
    examples: ['myorca auth login', 'myorca auth login --org Acme', 'myorca auth login --switch']
  },
  {
    path: ['auth', 'status'],
    summary: "Show which Myorca account this host's Myorca is signed in to",
    usage: 'myorca auth status [--json]',
    allowedFlags: [...GLOBAL_FLAGS],
    notes: ['Exits 0 when signed in and 1 otherwise.'],
    examples: ['myorca auth status']
  },
  {
    path: ['auth', 'logout'],
    summary: "Sign this host's Myorca out of its Myorca account",
    usage: 'myorca auth logout [--json]',
    allowedFlags: [...GLOBAL_FLAGS],
    examples: ['myorca auth logout']
  }
]
