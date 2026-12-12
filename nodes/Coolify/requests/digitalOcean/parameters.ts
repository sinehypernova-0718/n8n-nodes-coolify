import type { IDataObject, IExecuteFunctions } from 'n8n-workflow';

/** Read the documented optional token selectors used by the DigitalOcean lookup endpoints. */
export function digitalOceanTokenQuery(ctx: IExecuteFunctions, itemIndex: number): IDataObject {
	const tokenUuid = ctx.getNodeParameter('cloud_provider_token_uuid', itemIndex, '') as string;
	const legacyTokenId = ctx.getNodeParameter('cloud_provider_token_id', itemIndex, '') as string;
	const qs: IDataObject = {};

	if (tokenUuid !== '') qs.cloud_provider_token_uuid = tokenUuid;
	if (legacyTokenId !== '') qs.cloud_provider_token_id = legacyTokenId;
	return qs;
}
