import type { IExecuteFunctions } from 'n8n-workflow';
import type { CoolifyRequest } from '../types';

/** Build the request that lists the GitHub Apps available to the team. */
export async function listGithubAppsRequest(
	this: IExecuteFunctions,
	// The endpoint takes no parameter of this node, so the item index is not read.
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	itemIndex: number,
): Promise<CoolifyRequest> {
	return { method: 'GET', path: 'github-apps' };
}
