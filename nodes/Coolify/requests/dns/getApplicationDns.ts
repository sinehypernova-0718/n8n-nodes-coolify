import { type IExecuteFunctions } from 'n8n-workflow';

import type { CoolifyRequest } from '../types';
import { requireDnsApplicationUuid } from './parameters';

/**
 * Build the request that reads the DNS status of an application.
 *
 * The endpoint returns the DNS providers and the managed DNS records for
 * the domains of the application, together with the public addresses of
 * its server and the default address a new record uses when none is given.
 *
 * @param this The execution context of the node.
 * @param itemIndex Index of the input item the request belongs to.
 * @returns The request for `GET /applications/{uuid}/dns`.
 */
export async function getApplicationDnsRequest(
	this: IExecuteFunctions,
	itemIndex: number,
): Promise<CoolifyRequest> {
	const uuid = requireDnsApplicationUuid(this, itemIndex, 'get the DNS status of an application');

	return {
		method: 'GET',
		path: `applications/${uuid}/dns`,
	};
}
