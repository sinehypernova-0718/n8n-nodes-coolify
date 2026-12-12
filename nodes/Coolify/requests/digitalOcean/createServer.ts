import type { IExecuteFunctions } from 'n8n-workflow';

import type { CoolifyRequest } from '../types';

/**
 * Build the documented bodyless request that creates a DigitalOcean server.
 *
 * @param this The execution context of the node.
 * @param itemIndex Index of the input item the request belongs to.
 * @returns The request for `POST /servers/digitalocean`.
 */
export async function createDigitalOceanServerRequest(
	this: IExecuteFunctions,
	// The official endpoint contract declares no request body or parameters.
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	itemIndex: number,
): Promise<CoolifyRequest> {
	return {
		method: 'POST',
		path: 'servers/digitalocean',
	};
}
