export interface GitHubRepositoryTarget {
  owner: string;
  repo: string;
  branch: string;
}

export function parseRepositoryUrl(url: string): GitHubRepositoryTarget | null {
  const match = url.match(/github\.com\/([^/]+)\/([^/#?]+)/i);
  if (!match) {
    return null;
  }

  return {
    owner: match[1],
    repo: match[2].replace(".git", ""),
    branch: "main"
  };
}
