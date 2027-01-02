import type { IExecuteFunctions } from 'n8n-workflow';

import type { CoolifyRequest } from '../types';
import { hetznerTokenQuery } from './parameters';

/** Build the request for `GET /hetzner/ssh-keys`. */
export async function getHetznerSshKeysRequest(
	this: IExecuteFunctions,
	itemIndex: number,
): Promise<CoolifyRequest> {
	return { method: 'GET', path: 'hetzner/ssh-keys', qs: hetznerTokenQuery(this, itemIndex) };
}
