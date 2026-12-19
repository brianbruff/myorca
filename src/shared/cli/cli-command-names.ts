/** Every name the CLI has been installed under. The `my`-prefixed names are current; the plain
 *  ones are what older launchers, servers and RPC peers still send, so they stay accepted. */
export const CLI_COMMAND_NAMES = [
  'myorca',
  'myorca-ide',
  'myorca-dev',
  'orca',
  'orca-ide',
  'orca-dev'
] as const
export type CliCommandName = (typeof CLI_COMMAND_NAMES)[number]

export const WINDOWS_CLI_COMMAND_NAMES = ['myorca', 'myorca-ide', 'orca', 'orca-ide'] as const
export type WindowsCliCommandName = (typeof WINDOWS_CLI_COMMAND_NAMES)[number]

const CLI_COMMAND_NAME_SET: ReadonlySet<string> = new Set(CLI_COMMAND_NAMES)
const WINDOWS_CLI_COMMAND_NAME_SET: ReadonlySet<string> = new Set(WINDOWS_CLI_COMMAND_NAMES)

export function isCliCommandName(value: string): value is CliCommandName {
  return CLI_COMMAND_NAME_SET.has(value)
}

export function isWindowsCliCommandName(value: string): value is WindowsCliCommandName {
  return WINDOWS_CLI_COMMAND_NAME_SET.has(value)
}
