import type { IExecuteFunctions } from 'n8n-workflow';
import type { CoolifyRequest } from '../types';
import { buildGitHubAppBody } from './githubAppFields';

/** Build the request that creates a GitHub App. */
export async function createGithubAppRequest(
	this: IExecuteFunctions,
	itemIndex: number,
): Promise<CoolifyRequest> {
	return {
		method: 'POST',
		path: 'github-apps',
		body: buildGitHubAppBody(this, itemIndex, 'createGithubApp'),
	};
}
