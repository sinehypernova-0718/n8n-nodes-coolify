import type { IDataObject, IExecuteFunctions } from 'n8n-workflow';

import { requireDigitalOceanTokenSelectors } from './digitalOceanFields';

/** Read and validate the token selectors shared by the DigitalOcean lookups. */
export function digitalOceanTokenQuery(ctx: IExecuteFunctions, itemIndex: number): IDataObject {
	return requireDigitalOceanTokenSelectors(ctx, itemIndex);
}
