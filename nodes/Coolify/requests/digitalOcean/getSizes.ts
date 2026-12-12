import type { IExecuteFunctions } from 'n8n-workflow';

import type { CoolifyRequest } from '../types';
import { digitalOceanTokenQuery } from './parameters';

/** Build the request for `GET /digitalocean/sizes`. */
export async function getDigitalOceanSizesRequest(
	this: IExecuteFunctions,
	itemIndex: number,
): Promise<CoolifyRequest> {
	return {
		method: 'GET',
		path: 'digitalocean/sizes',
		qs: digitalOceanTokenQuery(this, itemIndex),
	};
}
