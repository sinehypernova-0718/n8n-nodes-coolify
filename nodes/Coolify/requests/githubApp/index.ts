import { createGithubAppRequest } from './createGithubApp';
import { deleteGithubAppRequest } from './deleteGithubApp';
import { listGithubAppsRequest } from './listGithubApps';
import { loadGithubAppRepositoriesRequest } from './loadGithubAppRepositories';
import { loadGithubRepositoryBranchesRequest } from './loadGithubRepositoryBranches';
import type { CoolifyRequestBuilder } from '../types';
import { updateGithubAppRequest } from './updateGithubApp';

/** Request builder registry for all documented GitHub App operations. */
export const githubAppRequestBuilders: Record<string, CoolifyRequestBuilder> = {
	createGithubApp: createGithubAppRequest,
	deleteGithubApp: deleteGithubAppRequest,
	list: listGithubAppsRequest,
	loadGithubAppRepositories: loadGithubAppRepositoriesRequest,
	loadGithubRepositoryBranches: loadGithubRepositoryBranchesRequest,
	updateGithubApp: updateGithubAppRequest,
};

export {
	buildGitHubAppBody,
	githubAppFieldProperty,
	githubAppFieldSpecs,
	GITHUB_APP_FIELDS,
	type GitHubAppFieldSpec,
} from './githubAppFields';
export {
	createGithubAppRequest,
	deleteGithubAppRequest,
	listGithubAppsRequest,
	loadGithubAppRepositoriesRequest,
	loadGithubRepositoryBranchesRequest,
	updateGithubAppRequest,
};
export { requireGithubAppId, requireGithubRepositorySegment } from './parameters';
