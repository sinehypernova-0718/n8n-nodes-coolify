import { type IExecuteFunctions } from 'n8n-workflow';

import type { CoolifyRequest } from '../types';

/**
 * Build the request that lists the DNS zones of the team.
 *
 * The endpoint lists the DNS zones that the Cloudflare tokens of the team
 * can access, together with the account and token of each zone and the
 * number of records Coolify manages in it. It requires admin or owner
 * access to the team and is answered with HTTP 403 without it. The
 * endpoint takes no parameter of this node.
 *
 * @param this The execution context of the node.
 * @param itemIndex Index of the input item the request belongs to.
 * @returns The request for `GET /dns/zones`.
 */
export async function listDnsZonesRequest(
	this: IExecuteFunctions,
	// The endpoint takes no parameter of this node, so the item index is
	// not read to build the request. A request builder keeps it in its
	// signature nevertheless, see `CoolifyRequestBuilder`.
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	itemIndex: number,
): Promise<CoolifyRequest> {
	return {
		method: 'GET',
		path: 'dns/zones',
	};
}
