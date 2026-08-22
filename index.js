/** Host entry for the browser-only Project Workbench bundle. */

/** Cordis plugin identity shown in Loader diagnostics. */
export const name = 'project-workbench'

/**
 * The bundle has no host-side service. Its browser half is discovered through
 * package.json#dsh.client and contributes the full-height overlay column.
 */
export function apply() {}
