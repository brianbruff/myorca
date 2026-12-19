/** On-disk folder (under the OS app-data dir) that packaged builds keep their profile in.
 *  Pinned to the pre-rebrand name: Electron would otherwise derive it from productName, moving
 *  every existing profile, and the CLI, launcher and log paths hard-code this folder. */
export const PACKAGED_DATA_FOLDER_NAME = 'Orca'
