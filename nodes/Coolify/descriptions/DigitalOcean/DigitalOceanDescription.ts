import type { INodeProperties } from 'n8n-workflow';

import { groupOptionalParameters } from '../parameterCollections';

/** Description of the documented DigitalOcean operations. */
const digitalOceanProperties: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		default: 'create',
		displayOptions: {
			show: {
				resource: ['digitalOcean'],
			},
		},
		options: [
			{
				name: 'Create Server',
				value: 'create',
				description:
					'Create a DigitalOcean droplet and link it as a Coolify server. The official API contract declares no request body or parameters. A cloud-init script or extra SSH key IDs need a token with deploy permission.',
				action: 'Create a digital ocean server',
			},
			{
				name: 'Get Images',
				value: 'getImages',
				description: 'Get the available DigitalOcean images',
				action: 'Get digital ocean images',
			},
			{
				name: 'Get Regions',
				value: 'getRegions',
				description: 'Get the available DigitalOcean regions',
				action: 'Get digital ocean regions',
			},
			{
				name: 'Get Sizes',
				value: 'getSizes',
				description: 'Get the available DigitalOcean sizes',
				action: 'Get digital ocean sizes',
			},
			{
				name: 'Get SSH Keys',
				value: 'getSshKeys',
				description: 'Get the SSH keys available to DigitalOcean',
				action: 'Get digital ocean SSH keys',
			},
		],
	},

	// ----------------------------------
	//      digitalOcean:getImages
	// ----------------------------------
	...digitalOceanTokenFields(['getImages']),

	// ----------------------------------
	//      digitalOcean:getRegions
	// ----------------------------------
	...digitalOceanTokenFields(['getRegions']),

	// ----------------------------------
	//      digitalOcean:getSizes
	// ----------------------------------
	...digitalOceanTokenFields(['getSizes']),

	// ----------------------------------
	//      digitalOcean:getSshKeys
	// ----------------------------------
	...digitalOceanTokenFields(['getSshKeys']),
];

function digitalOceanTokenFields(operations: string[]): INodeProperties[] {
	return [
		{
			displayName: 'Cloud Provider Token UUID',
			name: 'cloud_provider_token_uuid',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			displayOptions: {
				show: {
					resource: ['digitalOcean'],
					operation: operations,
				},
			},
			description: 'UUID of the cloud provider token to use for this lookup',
		},
		{
			displayName: 'Cloud Provider Token ID (Deprecated)',
			name: 'cloud_provider_token_id',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			displayOptions: {
				show: {
					resource: ['digitalOcean'],
					operation: operations,
				},
			},
			description: 'Legacy ID of the cloud provider token to use for this lookup',
		},
	];
}

export const digitalOceanFields = groupOptionalParameters(digitalOceanProperties, 'digitalOcean');
