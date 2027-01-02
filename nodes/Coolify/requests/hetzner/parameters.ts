import type { IDataObject, IExecuteFunctions } from 'n8n-workflow';

import { requireHetznerTokenSelectors } from './hetznerFields';

/** Read the required cloud provider token selector used by Hetzner lookups. */
export function hetznerTokenQuery(ctx: IExecuteFunctions, itemIndex: number): IDataObject {
	return requireHetznerTokenSelectors(ctx, itemIndex);
}

/** Read the Hetzner server-types location filter when supplied. */
export function hetznerServerTypeQuery(ctx: IExecuteFunctions, itemIndex: number): IDataObject {
	const qs = hetznerTokenQuery(ctx, itemIndex);
	const location = String(ctx.getNodeParameter('location', itemIndex, '')).trim();
	if (location !== '') qs.location = location;
	return qs;
}
