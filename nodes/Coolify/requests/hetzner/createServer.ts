import type { IExecuteFunctions } from 'n8n-workflow';

import type { CoolifyRequest } from '../types';
import { buildCreateHetznerServerBody } from './hetznerFields';

/** Build the request that creates a Hetzner server. */
export async function createHetznerServerRequest(
	this: IExecuteFunctions,
	itemIndex: number,
): Promise<CoolifyRequest> {
	return {
		method: 'POST',
		path: 'servers/hetzner',
		body: buildCreateHetznerServerBody(this, itemIndex),
	};
}
