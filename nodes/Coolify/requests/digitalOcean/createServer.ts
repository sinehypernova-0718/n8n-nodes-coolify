import type { IExecuteFunctions } from 'n8n-workflow';

import type { CoolifyRequest } from '../types';
import { buildCreateDigitalOceanServerBody } from './digitalOceanFields';

/**
 * Build the request that creates a DigitalOcean server.
 *
 * @param this The execution context of the node.
 * @param itemIndex Index of the input item the request belongs to.
 * @returns The request for `POST /servers/digitalocean`.
 */
export async function createDigitalOceanServerRequest(
	this: IExecuteFunctions,
	itemIndex: number,
): Promise<CoolifyRequest> {
	return {
		method: 'POST',
		path: 'servers/digitalocean',
		body: buildCreateDigitalOceanServerBody(this, itemIndex),
	};
}
