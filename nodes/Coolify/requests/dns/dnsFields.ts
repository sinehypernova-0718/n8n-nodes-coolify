/**
 * The field contract of the DNS endpoints.
 *
 * The endpoints manage the DNS records Coolify creates at a DNS provider
 * (Cloudflare) for the saved domains of an application or a service, and
 * list the DNS zones the team's Cloudflare tokens can access. The shared
 * request schemas of the published OpenAPI specification are:
 *
 * - `CreateDnsRecordRequest`: required `hostname`; optional
 *   `integration_token_uuid` and `address`;
 * - `ReplaceDnsRecordRequest`: required `hostname`, `record_id` and
 *   `current`; the same two optional fields. `record_id` and `current` are
 *   the `conflict.record_id` and `conflict.current` values of the HTTP 409
 *   response of a create request, and the record is replaced only when it
 *   still has the `current` value;
 * - the release endpoints take no body and accept the `delete_record` query
 *   parameter, whose API default is `true`.
 *
 * This module holds that field contract once:
 *
 * - the fields the endpoints accept, so the editor renders them from here,
 *   and
 * - the rules the request builders apply when they turn the editor values
 *   into a request body or query.
 *
 * The editor renders the fields from this module and the request builders
 * build the body from it, so a field can never be shown without being sent
 * or sent without being shown.
 *
 * The contract was verified against the official OpenAPI specification of
 * the Coolify sources at `v4.7.10` (`openapi.yaml`): it publishes no
 * pattern or enum for `hostname`, `address`, `record_id` or `current`, so
 * this module invents none. The upstream controller additionally caps
 * `hostname` at 255 characters, which the OpenAPI does not publish; that
 * limit is enforced locally in `readDnsHostname`. The module only trims
 * the values and rejects a blank required value before the request is
 * sent, matching the `TrimStrings` middleware and the
 * `ConvertEmptyStringsToNull` conversion the API applies to string fields,
 * under which a blank required value would be rejected by the API anyway.
 * These endpoints are first published in the `v4.6.0` OpenAPI (absent in
 * `v4.5.0`), so they require a Coolify instance of that era or newer. An
 * optional field the user left
 * blank is omitted from the body entirely, so the API applies its own
 * default: for `address` that is the `default_address` of the DNS status
 * of the resource, and for `integration_token_uuid` the token that manages
 * the zone of the hostname.
 */

import {
	type IDataObject,
	type IExecuteFunctions,
	type INodeProperties,
	NodeOperationError,
} from 'n8n-workflow';

/** The kind of the editor control of a DNS field. */
export type DnsFieldType = 'string' | 'boolean';

/** The contract of a single field of a DNS request. */
export interface DnsFieldSpec {
	/** The name of the field in the Coolify API, also the name of the editor parameter. */
	apiName:
		| 'hostname'
		| 'integration_token_uuid'
		| 'address'
		| 'record_id'
		| 'current'
		| 'delete_record';
	/** The label of the field in the editor. */
	displayName: string;
	/** The kind of the editor control. */
	type: DnsFieldType;
	/** The description of the field in the editor. */
	description: string;
}

/**
 * The fields the DNS endpoints accept, keyed by the API name.
 *
 * The API name and the editor parameter name are the same, because the
 * names of this resource follow the snake_case convention of the other
 * resources of this node.
 */
export const DNS_FIELDS: Record<DnsFieldSpec['apiName'], DnsFieldSpec> = {
	hostname: {
		apiName: 'hostname',
		displayName: 'Hostname',
		type: 'string',
		description: 'A saved domain of the resource',
	},
	integration_token_uuid: {
		apiName: 'integration_token_uuid',
		displayName: 'Integration Token UUID',
		type: 'string',
		description:
			'Cloudflare token to use. Required when several tokens manage the zone of the hostname. Leave empty to let Coolify choose the token of the zone.',
	},
	address: {
		apiName: 'address',
		displayName: 'Address',
		type: 'string',
		description:
			'A public address of the server. Leave empty to use the default address of the DNS status of the resource.',
	},
	record_id: {
		apiName: 'record_id',
		displayName: 'Record ID',
		type: 'string',
		description: 'The conflict record ID from the HTTP 409 response of a create request',
	},
	current: {
		apiName: 'current',
		displayName: 'Current',
		type: 'string',
		description:
			'The current value from the HTTP 409 response of a create request. The record is replaced only when it still has this value.',
	},
	delete_record: {
		apiName: 'delete_record',
		displayName: 'Delete Record',
		type: 'boolean',
		description:
			'Whether to delete the record at Cloudflare when it is released. The record is deleted only when Coolify created it, it did not change and no other resource uses the hostname.',
	},
};

/** The fields of a create DNS record body, in the order the body sends them. */
export function dnsCreateFieldSpecs(): DnsFieldSpec[] {
	return [DNS_FIELDS.hostname, DNS_FIELDS.integration_token_uuid, DNS_FIELDS.address];
}

/** The fields of a replace DNS record body, in the order the body sends them. */
export function dnsReplaceFieldSpecs(): DnsFieldSpec[] {
	return [
		DNS_FIELDS.hostname,
		DNS_FIELDS.integration_token_uuid,
		DNS_FIELDS.record_id,
		DNS_FIELDS.current,
		DNS_FIELDS.address,
	];
}

/** The editor control of a DNS field. */
export function dnsFieldProperty(spec: DnsFieldSpec): INodeProperties {
	return {
		displayName: spec.displayName,
		name: spec.apiName,
		type: spec.type,
		default: spec.type === 'boolean' ? true : '',
		description: spec.description,
	};
}

/**
 * Read and validate a required string field of a DNS request.
 *
 * @param ctx The execution context of the node.
 * @param itemIndex Index of the input item the request belongs to.
 * @param apiName The API name of the field, also its editor parameter name.
 * @param label The label of the field, used in the error message.
 * @param purpose What the operation does, used in the error message.
 * @returns The value of the field, trimmed.
 */
function readRequiredDnsField(
	ctx: IExecuteFunctions,
	itemIndex: number,
	apiName: DnsFieldSpec['apiName'],
	label: string,
	purpose: string,
): string {
	const value = (ctx.getNodeParameter(apiName, itemIndex, '') as string).trim();

	if (value === '') {
		throw new NodeOperationError(ctx.getNode(), `The ${label} is required to ${purpose}`, {
			itemIndex,
		});
	}

	return value;
}

/**
 * Maximum length of a DNS hostname. The upstream controller validates the
 * body field with `max:255` although the published OpenAPI schema carries
 * no such limit, so the limit is enforced here instead of at the API.
 */
const HOSTNAME_MAX_LENGTH = 255;

/**
 * Read and validate the hostname of a DNS record.
 *
 * The hostname is a saved domain of the application or service and is
 * required by every body of this resource, so a caller that needs it
 * rejects a blank value instead of sending one. It is also capped at
 * {@link HOSTNAME_MAX_LENGTH} characters, mirroring the controller rule.
 *
 * @param ctx The execution context of the node.
 * @param itemIndex Index of the input item the request belongs to.
 * @param purpose What the operation does, used in the error message.
 * @returns The hostname, trimmed.
 */
export function readDnsHostname(
	ctx: IExecuteFunctions,
	itemIndex: number,
	purpose: string,
): string {
	const hostname = readRequiredDnsField(
		ctx,
		itemIndex,
		DNS_FIELDS.hostname.apiName,
		'hostname',
		purpose,
	);

	if (Array.from(hostname).length > HOSTNAME_MAX_LENGTH) {
		throw new NodeOperationError(
			ctx.getNode(),
			`The hostname must be at most ${HOSTNAME_MAX_LENGTH} characters to ${purpose}`,
			{ itemIndex },
		);
	}

	return hostname;
}

/**
 * Read an optional string field of a DNS request.
 *
 * @param ctx The execution context of the node.
 * @param itemIndex Index of the input item the request belongs to.
 * @param apiName The API name of the field, also its editor parameter name.
 * @returns The value of the field, trimmed, or an empty string when unset.
 */
function readOptionalDnsField(
	ctx: IExecuteFunctions,
	itemIndex: number,
	apiName: DnsFieldSpec['apiName'],
): string {
	return (ctx.getNodeParameter(apiName, itemIndex, '') as string).trim();
}

/**
 * Add the optional fields of a DNS record body to a body under construction.
 *
 * An optional field the user left blank is omitted, so the API applies its
 * own default to it instead of receiving an invented value.
 *
 * @param body The body under construction.
 * @param ctx The execution context of the node.
 * @param itemIndex Index of the input item the request belongs to.
 */
function addOptionalDnsRecordFields(
	body: IDataObject,
	ctx: IExecuteFunctions,
	itemIndex: number,
): void {
	const integrationTokenUuid = readOptionalDnsField(
		ctx,
		itemIndex,
		DNS_FIELDS.integration_token_uuid.apiName,
	);
	if (integrationTokenUuid !== '') {
		body.integration_token_uuid = integrationTokenUuid;
	}

	const address = readOptionalDnsField(ctx, itemIndex, DNS_FIELDS.address.apiName);
	if (address !== '') {
		body.address = address;
	}
}

/**
 * Build the request body of a create DNS record endpoint.
 *
 * The endpoint requires the hostname of a saved domain of the resource and
 * accepts an optional integration token UUID and address. An existing
 * record with the same address is adopted by the API.
 *
 * @param ctx The execution context of the node.
 * @param itemIndex Index of the input item the request belongs to.
 * @param purpose What the operation does, used in the error message.
 * @returns The request body of the Coolify API.
 */
export function buildCreateDnsRecordBody(
	ctx: IExecuteFunctions,
	itemIndex: number,
	purpose: string,
): IDataObject {
	const body: IDataObject = {
		hostname: readDnsHostname(ctx, itemIndex, purpose),
	};

	addOptionalDnsRecordFields(body, ctx, itemIndex);

	return body;
}

/**
 * Build the request body of a replace DNS record endpoint.
 *
 * The endpoint requires the hostname, the `record_id` and the `current`
 * value of the conflicting record from the HTTP 409 response of a create
 * request, and accepts the same optional fields as the create endpoint.
 * The record is replaced only when it still has the `current` value.
 *
 * @param ctx The execution context of the node.
 * @param itemIndex Index of the input item the request belongs to.
 * @param purpose What the operation does, used in the error message.
 * @returns The request body of the Coolify API.
 */
export function buildReplaceDnsRecordBody(
	ctx: IExecuteFunctions,
	itemIndex: number,
	purpose: string,
): IDataObject {
	const body: IDataObject = {
		hostname: readDnsHostname(ctx, itemIndex, purpose),
	};

	const recordId = readRequiredDnsField(
		ctx,
		itemIndex,
		DNS_FIELDS.record_id.apiName,
		'record ID',
		purpose,
	);
	body.record_id = recordId;

	body.current = readRequiredDnsField(
		ctx,
		itemIndex,
		DNS_FIELDS.current.apiName,
		'current value',
		purpose,
	);

	addOptionalDnsRecordFields(body, ctx, itemIndex);

	return body;
}

/**
 * Read whether a release deletes the record at the DNS provider.
 *
 * The API default of the `delete_record` query parameter is `true`, and
 * the editor control carries that default, so a release sends the
 * parameter only when the user switched it off. This reader therefore
 * never rejects a value: whatever the control holds is what the user
 * chose, and the default case is represented by omitting the parameter.
 *
 * @param ctx The execution context of the node.
 * @param itemIndex Index of the input item the request belongs to.
 * @returns Whether the record is deleted at the DNS provider.
 */
export function readDeleteRecordFlag(ctx: IExecuteFunctions, itemIndex: number): boolean {
	return ctx.getNodeParameter(DNS_FIELDS.delete_record.apiName, itemIndex, true) as boolean;
}
