// A preview can share the workspace's editable content and uploads.
export function contentRoot() {
  return process.env.VASUNDHARA_CONTENT_ROOT || process.cwd();
}
