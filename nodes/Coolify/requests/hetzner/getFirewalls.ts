import type { IExecuteFunctions } from 'n8n-workflow';

import type { CoolifyRequest } from '../types';
import { hetznerTokenQuery } from './parameters';

/** Build the request for `GET /hetzner/firewalls`. */
export async function getHetznerFirewallsRequest(
	this: IExecuteFunctions,
	itemIndex: number,
): Promise<CoolifyRequest> {
	return { method: 'GET', path: 'hetzner/firewalls', qs: hetznerTokenQuery(this, itemIndex) };
}
