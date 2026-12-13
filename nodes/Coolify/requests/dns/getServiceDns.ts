import { type IExecuteFunctions } from 'n8n-workflow';

import type { CoolifyRequest } from '../types';
import { requireDnsServiceUuid } from './parameters';

/**
 * Build the request that reads the DNS status of a service.
 *
 * The endpoint returns the DNS providers and the managed DNS records for
 * the domains of the service, together with the public addresses of its
 * server and the default address a new record uses when none is given.
 *
 * @param this The execution context of the node.
 * @param itemIndex Index of the input item the request belongs to.
 * @returns The request for `GET /services/{uuid}/dns`.
 */
export async function getServiceDnsRequest(
	this: IExecuteFunctions,
	itemIndex: number,
): Promise<CoolifyRequest> {
	const uuid = requireDnsServiceUuid(this, itemIndex, 'get the DNS status of a service');

	return {
		method: 'GET',
		path: `services/${uuid}/dns`,
	};
}
