import type { IExecuteFunctions } from 'n8n-workflow';

import type { CoolifyRequest } from '../types';
import { digitalOceanTokenQuery } from './parameters';

/** Build the request for `GET /digitalocean/ssh-keys`. */
export async function getDigitalOceanSshKeysRequest(
	this: IExecuteFunctions,
	itemIndex: number,
): Promise<CoolifyRequest> {
	return {
		method: 'GET',
		path: 'digitalocean/ssh-keys',
		qs: digitalOceanTokenQuery(this, itemIndex),
	};
}
