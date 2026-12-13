import type { INodeProperties } from 'n8n-workflow';

import { groupOptionalParameters } from '../parameterCollections';
import { DNS_FIELDS, dnsFieldProperty } from '../../requests/dns/dnsFields';

/**
 * Description of the Coolify DNS resource.
 *
 * The operation selector lists the DNS operations this node supports. An
 * operation is only listed here once its request builder exists, so the
 * editor never offers an operation that the node cannot execute.
 */
const dnsProperties: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		default: 'createApplicationDnsRecord',
		displayOptions: {
			show: {
				resource: ['dns'],
			},
		},
		options: [
			{
				name: 'Create Application DNS Record',
				value: 'createApplicationDnsRecord',
				description:
					'Create a DNS record at Cloudflare that points a saved domain of the application to its server. An existing record with the same address is adopted. When another record uses the hostname the request is answered with HTTP 409, and with Continue On Fail enabled the conflict is returned in the output of the failed item, ready to be wired into the Replace Application DNS Record operation.',
				action: 'Create an application DNS record',
			},
			{
				name: 'Create Service DNS Record',
				value: 'createServiceDnsRecord',
				description:
					'Create a DNS record at Cloudflare that points a saved domain of the service to its server. An existing record with the same address is adopted. When another record uses the hostname the request is answered with HTTP 409, and with Continue On Fail enabled the conflict is returned in the output of the failed item, ready to be wired into the Replace Service DNS Record operation.',
				action: 'Create a service DNS record',
			},
			{
				name: 'Get Application DNS',
				value: 'getApplicationDns',
				description:
					'Get the DNS status of an application. The response carries the public addresses of its server, the default address of a new record and, per saved domain, its DNS providers and managed records.',
				action: 'Get the DNS status of an application',
			},
			{
				name: 'Get Service DNS',
				value: 'getServiceDns',
				description:
					'Get the DNS status of a service. The response carries the public addresses of its server, the default address of a new record and, per saved domain, its DNS providers and managed records.',
				action: 'Get the DNS status of a service',
			},
			{
				name: 'List DNS Zones',
				value: 'listZones',
				description:
					'List the DNS zones that the Cloudflare tokens of the team can access. Requires admin or owner access to the team, a token without it is answered with HTTP 403.',
				action: 'List DNS zones',
			},
			{
				name: 'Release Application DNS Record',
				value: 'releaseApplicationDnsRecord',
				description:
					'Release the managed DNS record of a hostname that the application no longer uses. With Delete Record switched on, Coolify deletes the record at Cloudflare only when it created the record, the record did not change and no other resource uses the hostname, and the result of the response reports the outcome.',
				action: 'Release an application DNS record',
			},
			{
				name: 'Release Service DNS Record',
				value: 'releaseServiceDnsRecord',
				description:
					'Release the managed DNS record of a hostname that the service no longer uses. With Delete Record switched on, Coolify deletes the record at Cloudflare only when it created the record, the record did not change and no other resource uses the hostname, and the result of the response reports the outcome.',
				action: 'Release a service DNS record',
			},
			{
				name: 'Replace Application DNS Record',
				value: 'replaceApplicationDnsRecord',
				description:
					'Point the conflicting record from the HTTP 409 response of a create request to the server of the application. The record is replaced only when it still has the current value of that conflict, a record that changed since is answered with HTTP 400.',
				action: 'Replace an application DNS record',
			},
			{
				name: 'Replace Service DNS Record',
				value: 'replaceServiceDnsRecord',
				description:
					'Point the conflicting record from the HTTP 409 response of a create request to the server of the service. The record is replaced only when it still has the current value of that conflict, a record that changed since is answered with HTTP 400.',
				action: 'Replace a service DNS record',
			},
		],
	},

	// ----------------------------------
	//     dns:createApplicationDnsRecord
	// ----------------------------------
	applicationUuidField(['createApplicationDnsRecord']),
	{
		...dnsFieldProperty(DNS_FIELDS.hostname),
		required: true,
		displayOptions: {
			show: {
				resource: ['dns'],
				operation: ['createApplicationDnsRecord'],
			},
		},
	},
	{
		...dnsFieldProperty(DNS_FIELDS.integration_token_uuid),
		displayOptions: {
			show: {
				resource: ['dns'],
				operation: ['createApplicationDnsRecord'],
			},
		},
	},
	{
		...dnsFieldProperty(DNS_FIELDS.address),
		displayOptions: {
			show: {
				resource: ['dns'],
				operation: ['createApplicationDnsRecord'],
			},
		},
	},

	// ----------------------------------
	//     dns:createServiceDnsRecord
	// ----------------------------------
	serviceUuidField(['createServiceDnsRecord']),
	{
		...dnsFieldProperty(DNS_FIELDS.hostname),
		required: true,
		displayOptions: {
			show: {
				resource: ['dns'],
				operation: ['createServiceDnsRecord'],
			},
		},
	},
	{
		...dnsFieldProperty(DNS_FIELDS.integration_token_uuid),
		displayOptions: {
			show: {
				resource: ['dns'],
				operation: ['createServiceDnsRecord'],
			},
		},
	},
	{
		...dnsFieldProperty(DNS_FIELDS.address),
		displayOptions: {
			show: {
				resource: ['dns'],
				operation: ['createServiceDnsRecord'],
			},
		},
	},

	// ----------------------------------
	//        dns:getApplicationDns
	// ----------------------------------
	applicationUuidField(['getApplicationDns']),

	// ----------------------------------
	//          dns:getServiceDns
	// ----------------------------------
	serviceUuidField(['getServiceDns']),

	// ----------------------------------
	//            dns:listZones
	// ----------------------------------
	// The list zones endpoint takes no parameter of this node, so it is
	// configured entirely through the operation selector.

	// ----------------------------------
	//     dns:releaseApplicationDnsRecord
	// ----------------------------------
	applicationUuidField(['releaseApplicationDnsRecord']),
	releaseNoticeField(['releaseApplicationDnsRecord']),
	{
		...dnsFieldProperty(DNS_FIELDS.hostname),
		required: true,
		displayOptions: {
			show: {
				resource: ['dns'],
				operation: ['releaseApplicationDnsRecord'],
			},
		},
	},
	{
		...dnsFieldProperty(DNS_FIELDS.delete_record),
		displayOptions: {
			show: {
				resource: ['dns'],
				operation: ['releaseApplicationDnsRecord'],
			},
		},
	},

	// ----------------------------------
	//       dns:releaseServiceDnsRecord
	// ----------------------------------
	serviceUuidField(['releaseServiceDnsRecord']),
	releaseNoticeField(['releaseServiceDnsRecord']),
	{
		...dnsFieldProperty(DNS_FIELDS.hostname),
		required: true,
		displayOptions: {
			show: {
				resource: ['dns'],
				operation: ['releaseServiceDnsRecord'],
			},
		},
	},
	{
		...dnsFieldProperty(DNS_FIELDS.delete_record),
		displayOptions: {
			show: {
				resource: ['dns'],
				operation: ['releaseServiceDnsRecord'],
			},
		},
	},

	// ----------------------------------
	//     dns:replaceApplicationDnsRecord
	// ----------------------------------
	applicationUuidField(['replaceApplicationDnsRecord']),
	{
		...dnsFieldProperty(DNS_FIELDS.hostname),
		required: true,
		displayOptions: {
			show: {
				resource: ['dns'],
				operation: ['replaceApplicationDnsRecord'],
			},
		},
	},
	{
		...dnsFieldProperty(DNS_FIELDS.record_id),
		required: true,
		displayOptions: {
			show: {
				resource: ['dns'],
				operation: ['replaceApplicationDnsRecord'],
			},
		},
	},
	{
		...dnsFieldProperty(DNS_FIELDS.current),
		required: true,
		displayOptions: {
			show: {
				resource: ['dns'],
				operation: ['replaceApplicationDnsRecord'],
			},
		},
	},
	{
		...dnsFieldProperty(DNS_FIELDS.integration_token_uuid),
		displayOptions: {
			show: {
				resource: ['dns'],
				operation: ['replaceApplicationDnsRecord'],
			},
		},
	},
	{
		...dnsFieldProperty(DNS_FIELDS.address),
		displayOptions: {
			show: {
				resource: ['dns'],
				operation: ['replaceApplicationDnsRecord'],
			},
		},
	},

	// ----------------------------------
	//       dns:replaceServiceDnsRecord
	// ----------------------------------
	serviceUuidField(['replaceServiceDnsRecord']),
	{
		...dnsFieldProperty(DNS_FIELDS.hostname),
		required: true,
		displayOptions: {
			show: {
				resource: ['dns'],
				operation: ['replaceServiceDnsRecord'],
			},
		},
	},
	{
		...dnsFieldProperty(DNS_FIELDS.record_id),
		required: true,
		displayOptions: {
			show: {
				resource: ['dns'],
				operation: ['replaceServiceDnsRecord'],
			},
		},
	},
	{
		...dnsFieldProperty(DNS_FIELDS.current),
		required: true,
		displayOptions: {
			show: {
				resource: ['dns'],
				operation: ['replaceServiceDnsRecord'],
			},
		},
	},
	{
		...dnsFieldProperty(DNS_FIELDS.integration_token_uuid),
		displayOptions: {
			show: {
				resource: ['dns'],
				operation: ['replaceServiceDnsRecord'],
			},
		},
	},
	{
		...dnsFieldProperty(DNS_FIELDS.address),
		displayOptions: {
			show: {
				resource: ['dns'],
				operation: ['replaceServiceDnsRecord'],
			},
		},
	},
];

/** The DNS fields with optional fields grouped into operation collections (version 2). */
export const dnsFields = groupOptionalParameters(dnsProperties, 'dns');

/**
 * The warning of a release DNS operation.
 *
 * Releasing with the default of the delete toggle deletes the managed
 * record at Cloudflare when Coolify owns it, so the editor warns before
 * the destructive default is executed.
 *
 * @param operations The operations the field is shown for.
 * @returns The editor field of the operations.
 */
function releaseNoticeField(operations: string[]): INodeProperties {
	return {
		displayName:
			'By default, releasing deletes the managed record at Cloudflare when Coolify created it. Switch Delete Record off to keep the record.',
		name: 'notice',
		type: 'notice',
		default: '',
		displayOptions: {
			show: {
				resource: ['dns'],
				operation: operations,
			},
		},
	};
}

/**
 * The application locator of a DNS operation.
 *
 * @param operations The operations the field is shown for.
 * @returns The editor field of the operations.
 */
function applicationUuidField(operations: string[]): INodeProperties {
	return {
		displayName: 'Application UUID',
		name: 'applicationUuid',
		type: 'resourceLocator',
		default: { mode: 'list', value: '' },
		required: true,
		modes: [
			{
				displayName: 'From List',
				name: 'list',
				type: 'list',
				typeOptions: { searchListMethod: 'searchApplications', searchable: true },
			},
			{ displayName: 'By UUID', name: 'id', type: 'string' },
		],
		displayOptions: {
			show: {
				resource: ['dns'],
				operation: operations,
			},
		},
		description: 'Application the DNS operation works on',
	};
}

/**
 * The service locator of a DNS operation.
 *
 * @param operations The operations the field is shown for.
 * @returns The editor field of the operations.
 */
function serviceUuidField(operations: string[]): INodeProperties {
	return {
		displayName: 'Service UUID',
		name: 'serviceUuid',
		type: 'resourceLocator',
		default: { mode: 'list', value: '' },
		required: true,
		modes: [
			{
				displayName: 'From List',
				name: 'list',
				type: 'list',
				typeOptions: { searchListMethod: 'searchServices', searchable: true },
			},
			{ displayName: 'By UUID', name: 'id', type: 'string' },
		],
		displayOptions: {
			show: {
				resource: ['dns'],
				operation: operations,
			},
		},
		description: 'Service the DNS operation works on',
	};
}
