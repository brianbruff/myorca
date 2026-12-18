export function resolveDiagnosticOrcaChannel(): 'stable' | 'rc' | 'dev' {
  return typeof ORCA_BUILD_IDENTITY !== 'undefined' && ORCA_BUILD_IDENTITY
    ? ORCA_BUILD_IDENTITY
    : 'dev'
}
