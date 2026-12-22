import type { IExecuteFunctions } from 'n8n-workflow';
import type { CoolifyRequest } from '../types';
import { buildGitHubAppBody } from './githubAppFields';
import { requireGithubAppId } from './parameters';

/** Build the partial update request for a GitHub App. */
export async function updateGithubAppRequest(
	this: IExecuteFunctions,
	itemIndex: number,
): Promise<CoolifyRequest> {
	return {
		method: 'PATCH',
		path: `github-apps/${requireGithubAppId(this, itemIndex)}`,
		body: buildGitHubAppBody(this, itemIndex, 'updateGithubApp'),
	};
}
