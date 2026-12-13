import { type IExecuteFunctions } from 'n8n-workflow';

import type { CoolifyRequest } from '../types';
import { readDeleteRecordFlag } from './dnsFields';
import { requireDnsApplicationUuid, requireDnsRecordHostname } from './parameters';

/**
 * Build the request that releases the DNS record of an application hostname.
 *
 * The endpoint releases the managed DNS record of a hostname that the
 * application no longer uses. Unless the user switched the delete toggle
 * off, it deletes the record at the DNS provider, but only when Coolify
 * created the record, the record did not change and no other resource uses
 * the hostname; the response `result` reports which of these happened
 * (`deleted`, `already_gone`, `not_owned`, `changed_externally` or
 * `kept`). Removing a domain through the API already queues this release,
 * so the endpoint retries it or keeps the record. An application that
 * still uses the hostname is answered with HTTP 422, and HTTP 502 means
 * the DNS provider did not respond.
 *
 * The `delete_record` query parameter is sent only when the user switched
 * it off: its API default is `true`, so omitting it deletes the record
 * exactly as sending `true` would.
 *
 * @param this The execution context of the node.
 * @param itemIndex Index of the input item the request belongs to.
 * @returns The request for `DELETE /applications/{uuid}/dns/{hostname}`.
 */
export async function releaseApplicationDnsRecordRequest(
	this: IExecuteFunctions,
	itemIndex: number,
): Promise<CoolifyRequest> {
	const uuid = requireDnsApplicationUuid(this, itemIndex, 'release a DNS record of an application');
	const hostname = requireDnsRecordHostname(
		this,
		itemIndex,
		'release a DNS record of an application',
	);

	return {
		method: 'DELETE',
		path: `applications/${uuid}/dns/${hostname}`,
		...(readDeleteRecordFlag(this, itemIndex) ? {} : { qs: { delete_record: false } }),
		retrySafety: 'unsafe',
	};
}
