import type { IExecuteFunctions } from 'n8n-workflow';
import type { CoolifyRequest } from '../types';
import { requireGithubAppId, requireGithubRepositorySegment } from './parameters';

/** Build the request that loads branches for a repository installed on a GitHub App. */
export async function loadGithubRepositoryBranchesRequest(
	this: IExecuteFunctions,
	itemIndex: number,
): Promise<CoolifyRequest> {
	const githubAppId = requireGithubAppId(this, itemIndex);
	const owner = requireGithubRepositorySegment(this, itemIndex, 'owner');
	const repo = requireGithubRepositorySegment(this, itemIndex, 'repo');
	return {
		method: 'GET',
		path: `github-apps/${githubAppId}/repositories/${owner}/${repo}/branches`,
	};
}
