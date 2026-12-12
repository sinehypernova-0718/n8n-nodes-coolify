import type { INodeProperties } from 'n8n-workflow';

import { groupOptionalParameters } from '../parameterCollections';
import {
	DIGITAL_OCEAN_FIELDS,
	digitalOceanFieldProperty,
	digitalOceanServerFieldSpecs,
} from '../../requests/digitalOcean/digitalOceanFields';

const DIGITAL_OCEAN_TOKEN_FIELDS = [
	DIGITAL_OCEAN_FIELDS.cloud_provider_token_uuid,
	DIGITAL_OCEAN_FIELDS.cloud_provider_token_id,
];

/** Description of the DigitalOcean resource and its supported operations. */
const digitalOceanProperties: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		default: 'createServer',
		displayOptions: {
			show: {
				resource: ['digitalOcean'],
			},
		},
		options: [
			{
				name: 'Create Server',
				value: 'createServer',
				description:
					'Create a DigitalOcean Droplet and link it as a Coolify server. Select a private key registered with Coolify. A cloud-init script or additional SSH keys require a token with deploy permission.',
				action: 'Create a digital ocean server',
			},
			{
				name: 'Get Images',
				value: 'getImages',
				description: 'Get available DigitalOcean images for a cloud provider token',
				action: 'Get digital ocean images',
			},
			{
				name: 'Get Regions',
				value: 'getRegions',
				description: 'Get available DigitalOcean regions for a cloud provider token',
				action: 'Get digital ocean regions',
			},
			{
				name: 'Get Sizes',
				value: 'getSizes',
				description: 'Get available DigitalOcean sizes for a cloud provider token',
				action: 'Get digital ocean sizes',
			},
			{
				name: 'Get SSH Keys',
				value: 'getSshKeys',
				description: 'Get SSH keys available to a DigitalOcean cloud provider token',
				action: 'Get digital ocean SSH keys',
			},
		],
	},

	// ----------------------------------
	//      digitalOcean:createServer
	// ----------------------------------
	...digitalOceanTokenProperties(['createServer']),
	...digitalOceanServerFieldSpecs()
		.filter((spec) => spec.required)
		.map((spec) => ({
			...digitalOceanFieldProperty(spec),
			required: true,
			displayOptions: {
				show: {
					resource: ['digitalOcean'],
					operation: ['createServer'],
				},
			},
		})),
	...digitalOceanServerFieldSpecs()
		.filter(
			(spec) =>
				!spec.required &&
				spec.apiName !== DIGITAL_OCEAN_FIELDS.cloud_provider_token_uuid.apiName &&
				spec.apiName !== DIGITAL_OCEAN_FIELDS.cloud_provider_token_id.apiName,
		)
		.map((spec) => ({
			...digitalOceanFieldProperty(spec),
			displayOptions: {
				show: {
					resource: ['digitalOcean'],
					operation: ['createServer'],
				},
			},
		})),

	// ----------------------------------
	//      digitalOcean:getImages
	// ----------------------------------
	...digitalOceanTokenProperties(['getImages']),

	// ----------------------------------
	//      digitalOcean:getRegions
	// ----------------------------------
	...digitalOceanTokenProperties(['getRegions']),

	// ----------------------------------
	//      digitalOcean:getSizes
	// ----------------------------------
	...digitalOceanTokenProperties(['getSizes']),

	// ----------------------------------
	//      digitalOcean:getSshKeys
	// ----------------------------------
	...digitalOceanTokenProperties(['getSshKeys']),
];

function digitalOceanTokenProperties(operations: string[]): INodeProperties[] {
	return DIGITAL_OCEAN_TOKEN_FIELDS.map((spec) => ({
		...digitalOceanFieldProperty(spec),
		displayOptions: {
			show: {
				resource: ['digitalOcean'],
				operation: operations,
			},
		},
	}));
}

export const digitalOceanFields = groupOptionalParameters(digitalOceanProperties, 'digitalOcean');
