import type { IExecuteFunctions } from 'n8n-workflow';

import type { CoolifyRequest } from '../types';
import { hetznerTokenQuery } from './parameters';

/** Build the request for `GET /hetzner/images`. */
export async function getHetznerImagesRequest(
	this: IExecuteFunctions,
	itemIndex: number,
): Promise<CoolifyRequest> {
	return { method: 'GET', path: 'hetzner/images', qs: hetznerTokenQuery(this, itemIndex) };
}
