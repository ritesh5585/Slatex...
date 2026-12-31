import { githubGraphQL, githubRest } from "../client";
import { GET_REPO_BUNDLE_QUERY } from "../queries/bundles.query";
import { NotFoundError } from "../with-github-errors";
import { cached } from "@/lib/infra/cache";
import { enforceLimit } from "@/lib/infra/rate-limiter";
import {
  isTransientFallbackError,
  mapRestRepoToGql,
  type RestRepo,
} from "../mappers/rest-fallback";
import type { GitHubRepoGQL } from "../types";

interface RepoBundleResponse {
  rateLimit: { cost: number; remaining: number; resetAt: string };
  repository:
    | (GitHubRepoGQL & {
        languages: {
          edges: { size: number; node: { name: string; color: string } }[];
        };
        readmeMd: { text: string | null } | null;
        readmeLower: { text: string | null } | null;
        readmeRst: { text: string | null } | null;
        readmeTxt: { text: string | null } | null;
      })
    | null;
}

export interface RepoBundle {
  repo: GitHubRepoGQL;
  languageEdges: { size: number; node: { name: string; color: string } }[];
  readme: string | null;
}

async function fetchRepoViaRest(owner: string, name: string): Promise<RepoBundle> {
  const repo = await githubRest<RestRepo>(
    `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(name)}`,
  );
  return {
    repo: mapRestRepoToGql(repo),
    languageEdges: [],
    readme: null,
  };
}

export const getRepoBundle = (
  owner: string,
  name: string,
  skipRateLimit: boolean = false,
): Promise<RepoBundle> =>
  cached(
    `gh:v1:repo-bundle:${owner}/${name}`.toLowerCase(),
    600,
    async () => {
      if (!skipRateLimit) {
        await enforceLimit("gh/repo-bundle");
      }

      try {
        const data = await githubGraphQL<RepoBundleResponse>(GET_REPO_BUNDLE_QUERY, {
          owner,
          name,
        });

        const rl = data.rateLimit;
        console.log(`[rl] bundle=repo-bundle cost=${rl.cost} remaining=${rl.remaining}`);

        if (!data.repository) throw new NotFoundError(`Repository "${owner}/${name}"`);

        const r = data.repository;
        const readme =
          r.readmeMd?.text ?? r.readmeLower?.text ?? r.readmeRst?.text ?? r.readmeTxt?.text ?? null;

        return {
          repo: r,
          languageEdges: r.languages.edges,
          readme,
        };
      } catch (err) {
        if (!isTransientFallbackError(err)) throw err;
        return fetchRepoViaRest(owner, name);
      }
    },
    { staleTtl: 3600, canServeStaleOnError: isTransientFallbackError },
  );
