import type { IExecuteFunctions } from 'n8n-workflow';
import type { CoolifyRequest } from '../types';
import { requireGithubAppId } from './parameters';

/** Build the request that deletes a GitHub App that is not in use. */
export async function deleteGithubAppRequest(
	this: IExecuteFunctions,
	itemIndex: number,
): Promise<CoolifyRequest> {
	return {
		method: 'DELETE',
		path: `github-apps/${requireGithubAppId(this, itemIndex)}`,
	};
}
