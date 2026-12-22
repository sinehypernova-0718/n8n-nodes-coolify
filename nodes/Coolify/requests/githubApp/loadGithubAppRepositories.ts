import type { IExecuteFunctions } from 'n8n-workflow';
import type { CoolifyRequest } from '../types';
import { requireGithubAppId } from './parameters';

/** Build the request that loads repositories for a GitHub App. */
export async function loadGithubAppRepositoriesRequest(
	this: IExecuteFunctions,
	itemIndex: number,
): Promise<CoolifyRequest> {
	return {
		method: 'GET',
		path: `github-apps/${requireGithubAppId(this, itemIndex)}/repositories`,
	};
}
