import type { IExecuteFunctions } from 'n8n-workflow';

import type { CoolifyRequest } from '../types';
import { hetznerTokenQuery } from './parameters';

/** Build the request for `GET /hetzner/networks`. */
export async function getHetznerNetworksRequest(
	this: IExecuteFunctions,
	itemIndex: number,
): Promise<CoolifyRequest> {
	return { method: 'GET', path: 'hetzner/networks', qs: hetznerTokenQuery(this, itemIndex) };
}
