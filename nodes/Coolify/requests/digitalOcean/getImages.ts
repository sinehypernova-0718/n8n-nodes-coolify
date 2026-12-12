import type { IExecuteFunctions } from 'n8n-workflow';

import type { CoolifyRequest } from '../types';
import { digitalOceanTokenQuery } from './parameters';

/** Build the request for `GET /digitalocean/images`. */
export async function getDigitalOceanImagesRequest(
	this: IExecuteFunctions,
	itemIndex: number,
): Promise<CoolifyRequest> {
	return {
		method: 'GET',
		path: 'digitalocean/images',
		qs: digitalOceanTokenQuery(this, itemIndex),
	};
}
