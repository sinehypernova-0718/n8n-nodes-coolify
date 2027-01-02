import type { INodeProperties } from 'n8n-workflow';

import { groupOptionalParameters } from '../parameterCollections';
import {
	HETZNER_FIELDS,
	hetznerFieldProperty,
	hetznerServerFieldSpecs,
} from '../../requests/hetzner/hetznerFields';

const HETZNER_TOKEN_FIELDS = [
	HETZNER_FIELDS.cloud_provider_token_uuid,
	HETZNER_FIELDS.cloud_provider_token_id,
];

/** Description of the Hetzner resource and its supported operations. */
const hetznerProperties: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		default: 'createServer',
		displayOptions: { show: { resource: ['hetzner'] } },
		options: [
			{
				name: 'Create Server',
				value: 'createServer',
				description:
					'Create a Hetzner server and register it in Coolify. A cloud-init script or additional SSH keys require deploy permission.',
				action: 'Create a hetzner server',
			},
			{
				name: 'Get Firewalls',
				value: 'getFirewalls',
				description: 'Get existing Hetzner firewalls for the current project',
				action: 'Get hetzner firewalls',
			},
			{
				name: 'Get Images',
				value: 'getImages',
				description: 'Get available Hetzner system images',
				action: 'Get hetzner images',
			},
			{
				name: 'Get Locations',
				value: 'getLocations',
				description: 'Get available Hetzner datacenter locations',
				action: 'Get hetzner locations',
			},
			{
				name: 'Get Networks',
				value: 'getNetworks',
				description: 'Get existing Hetzner private networks for the current project',
				action: 'Get hetzner networks',
			},
			{
				name: 'Get Server Types',
				value: 'getServerTypes',
				description: 'Get Hetzner server types that are available to order',
				action: 'Get hetzner server types',
			},
			{
				name: 'Get SSH Keys',
				value: 'getSshKeys',
				description: 'Get SSH keys stored in the Hetzner account',
				action: 'Get hetzner SSH keys',
			},
		],
	},
	// ---- hetzner:createServer ----
	...hetznerTokenProperties(['createServer']),
	...hetznerServerFieldSpecs()
		.filter((spec) => spec.required)
		.map((spec) => ({
			...hetznerFieldProperty(spec),
			required: true,
			displayOptions: { show: { resource: ['hetzner'], operation: ['createServer'] } },
		})),
	...hetznerServerFieldSpecs()
		.filter(
			(spec) =>
				!spec.required &&
				!HETZNER_TOKEN_FIELDS.some((tokenField) => tokenField.apiName === spec.apiName),
		)
		.map((spec) => ({
			...hetznerFieldProperty(spec),
			displayOptions: { show: { resource: ['hetzner'], operation: ['createServer'] } },
		})),
	// ---- hetzner:getFirewalls ----
	...hetznerTokenProperties(['getFirewalls']),
	// ---- hetzner:getImages ----
	...hetznerTokenProperties(['getImages']),
	// ---- hetzner:getLocations ----
	...hetznerTokenProperties(['getLocations']),
	// ---- hetzner:getNetworks ----
	...hetznerTokenProperties(['getNetworks']),
	// ---- hetzner:getServerTypes ----
	...hetznerTokenProperties(['getServerTypes']),
	{
		...hetznerFieldProperty({
			apiName: 'location',
			displayName: 'Location',
			type: 'string',
			description: 'Filter server types to those available in this location',
			default: '',
			placeholder: 'nbg1',
		}),
		displayOptions: { show: { resource: ['hetzner'], operation: ['getServerTypes'] } },
	},
	// ---- hetzner:getSshKeys ----
	...hetznerTokenProperties(['getSshKeys']),
];

function hetznerTokenProperties(operations: string[]): INodeProperties[] {
	return HETZNER_TOKEN_FIELDS.map((spec) => ({
		...hetznerFieldProperty(spec),
		displayOptions: { show: { resource: ['hetzner'], operation: operations } },
	}));
}

export const hetznerFields = groupOptionalParameters(hetznerProperties, 'hetzner');
