// CI release builds embed the official channel; contributor builds use null.
declare const ORCA_BUILD_IDENTITY: 'stable' | 'rc' | null

// Full commit the build was made from (`git rev-parse HEAD`); official skill installs pin to it.
declare const ORCA_BUILD_COMMIT: string
