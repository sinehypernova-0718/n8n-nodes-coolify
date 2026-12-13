import { type IExecuteFunctions } from 'n8n-workflow';

import type { CoolifyRequest } from '../types';
import { buildReplaceDnsRecordBody } from './dnsFields';
import { requireDnsApplicationUuid } from './parameters';

/**
 * Build the request that replaces a conflicting DNS record of an application.
 *
 * The endpoint points the conflicting record from the HTTP 409 response of
 * a create request to the server of the application. The record is
 * replaced only when it still has the `current` value of that conflict; a
 * record that changed since is answered with HTTP 400. HTTP 423 means
 * another DNS change for the hostname is in progress.
 *
 * @param this The execution context of the node.
 * @param itemIndex Index of the input item the request belongs to.
 * @returns The request for `POST /applications/{uuid}/dns/replace`.
 */
export async function replaceApplicationDnsRecordRequest(
	this: IExecuteFunctions,
	itemIndex: number,
): Promise<CoolifyRequest> {
	const uuid = requireDnsApplicationUuid(this, itemIndex, 'replace a DNS record of an application');

	const body = buildReplaceDnsRecordBody(this, itemIndex, 'replace a DNS record of an application');

	return {
		method: 'POST',
		path: `applications/${uuid}/dns/replace`,
		body,
	};
}
