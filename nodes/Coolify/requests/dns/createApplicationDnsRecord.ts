import { type IExecuteFunctions } from 'n8n-workflow';

import type { CoolifyRequest } from '../types';
import { buildCreateDnsRecordBody } from './dnsFields';
import { requireDnsApplicationUuid } from './parameters';

/**
 * Build the request that creates a DNS record of an application.
 *
 * The endpoint creates a DNS record at the DNS provider that points a
 * saved domain of the application to its server, and adopts an existing
 * record with the same address. When another record already uses the
 * hostname it is answered with HTTP 409 and a conflict whose `record_id`
 * and `current` values the replace operation of this resource consumes.
 * With Continue On Fail enabled the node returns the body of that
 * response in the output of the failed item, so a following workflow
 * item can wire `conflict.record_id` and `conflict.current` into the
 * replace operation. HTTP 423 means another DNS change for the
 * hostname is in progress.
 *
 * @param this The execution context of the node.
 * @param itemIndex Index of the input item the request belongs to.
 * @returns The request for `POST /applications/{uuid}/dns`.
 */
export async function createApplicationDnsRecordRequest(
	this: IExecuteFunctions,
	itemIndex: number,
): Promise<CoolifyRequest> {
	const uuid = requireDnsApplicationUuid(this, itemIndex, 'create a DNS record of an application');

	const body = buildCreateDnsRecordBody(this, itemIndex, 'create a DNS record of an application');

	return {
		method: 'POST',
		path: `applications/${uuid}/dns`,
		body,
	};
}
