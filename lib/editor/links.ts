const encodePath = (s: string) => s.split("/").map(encodeURIComponent).join("/");

interface LinkOptions {
  ref?: string;
  path?: string;
}

export function githubDevUrl(owner: string, repo: string, { ref, path }: LinkOptions = {}) {
  const base = `https://github.dev/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;
  if (!ref) return base;
  if (path) return `${base}/blob/${encodePath(ref)}/${encodePath(path)}`;
  return `${base}/tree/${encodePath(ref)}`;
}
