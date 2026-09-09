export function normalizeBasePath(basePath: string | undefined): string {
  const trimmed = basePath?.trim() ?? "";
  if (!trimmed || trimmed === "/") {
    return "/";
  }
  if (trimmed === "./") {
    return "./";
  }

  return `/${trimmed.replace(/^\/+|\/+$/g, "")}/`;
}
