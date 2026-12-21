import type { IExecuteFunctions } from 'n8n-workflow';

import type { CoolifyRequest } from '../types';

/**
 * Build the request that lists the Gitea apps available to the team.
 *
 * The endpoint takes no parameter of this node.
 *
 * @param this The execution context of the node.
 * @param itemIndex Index of the input item the request belongs to.
 * @returns The request for `GET /gitea-apps`.
 */
export async function listGiteaAppsRequest(
	this: IExecuteFunctions,
	// The endpoint takes no parameter of this node, so the item index is not read.
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	itemIndex: number,
): Promise<CoolifyRequest> {
	return {
		method: 'GET',
		path: 'gitea-apps',
	};
}
