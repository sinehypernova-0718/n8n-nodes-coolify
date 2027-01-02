import type { IExecuteFunctions } from 'n8n-workflow';

import type { CoolifyRequest } from '../types';
import { hetznerServerTypeQuery } from './parameters';

/** Build the request for `GET /hetzner/server-types`. */
export async function getHetznerServerTypesRequest(
	this: IExecuteFunctions,
	itemIndex: number,
): Promise<CoolifyRequest> {
	return {
		method: 'GET',
		path: 'hetzner/server-types',
		qs: hetznerServerTypeQuery(this, itemIndex),
	};
}
