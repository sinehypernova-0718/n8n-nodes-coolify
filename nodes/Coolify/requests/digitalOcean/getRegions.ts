import type { IExecuteFunctions } from 'n8n-workflow';

import type { CoolifyRequest } from '../types';
import { digitalOceanTokenQuery } from './parameters';

/** Build the request for `GET /digitalocean/regions`. */
export async function getDigitalOceanRegionsRequest(
	this: IExecuteFunctions,
	itemIndex: number,
): Promise<CoolifyRequest> {
	return {
		method: 'GET',
		path: 'digitalocean/regions',
		qs: digitalOceanTokenQuery(this, itemIndex),
	};
}
