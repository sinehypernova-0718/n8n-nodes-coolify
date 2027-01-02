import type { IExecuteFunctions } from 'n8n-workflow';

import type { CoolifyRequest } from '../types';
import { hetznerTokenQuery } from './parameters';

/** Build the request for `GET /hetzner/locations`. */
export async function getHetznerLocationsRequest(
	this: IExecuteFunctions,
	itemIndex: number,
): Promise<CoolifyRequest> {
	return { method: 'GET', path: 'hetzner/locations', qs: hetznerTokenQuery(this, itemIndex) };
}
