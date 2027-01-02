import {
	NodeOperationError,
	type IDataObject,
	type IExecuteFunctions,
	type INodeProperties,
} from 'n8n-workflow';

/** Hetzner field controls used by the server creation contract. */
export type HetznerFieldType = 'string' | 'boolean' | 'number' | 'numberList' | 'booleanChoice';

/** Published API and editor contract for a Hetzner server field. */
export interface HetznerFieldSpec {
	apiName:
		| 'cloud_provider_token_uuid'
		| 'cloud_provider_token_id'
		| 'location'
		| 'server_type'
		| 'image'
		| 'name'
		| 'private_key_uuid'
		| 'enable_ipv4'
		| 'enable_ipv6'
		| 'enable_backups'
		| 'hetzner_ssh_key_ids'
		| 'hetzner_firewall_ids'
		| 'hetzner_network_ids'
		| 'cloud_init_script'
		| 'instant_validate';
	displayName: string;
	type: HetznerFieldType;
	description: string;
	default: string | boolean | number | number[];
	apiDefault?: boolean;
	required?: boolean;
	placeholder?: string;
}

/** The single source of truth for Hetzner create-server editor and body fields. */
export const HETZNER_FIELDS: Record<HetznerFieldSpec['apiName'], HetznerFieldSpec> = {
	cloud_provider_token_uuid: {
		apiName: 'cloud_provider_token_uuid',
		displayName: 'Cloud Provider Token UUID',
		type: 'string',
		description: 'Preferred UUID of the Hetzner cloud provider token',
		default: '',
	},
	cloud_provider_token_id: {
		apiName: 'cloud_provider_token_id',
		displayName: 'Cloud Provider Token ID (Deprecated)',
		type: 'string',
		description: 'Legacy cloud provider token ID for backward compatibility',
		default: '',
	},
	location: {
		apiName: 'location',
		displayName: 'Location',
		type: 'string',
		description: 'Hetzner location name, such as nbg1',
		default: '',
		required: true,
		placeholder: 'nbg1',
	},
	server_type: {
		apiName: 'server_type',
		displayName: 'Server Type',
		type: 'string',
		description: 'Hetzner server type name available in the selected location',
		default: '',
		required: true,
		placeholder: 'cx23',
	},
	image: {
		apiName: 'image',
		displayName: 'Image ID',
		type: 'number',
		description: 'Integer ID of the Hetzner system image to install',
		default: 0,
		required: true,
	},
	name: {
		apiName: 'name',
		displayName: 'Server Name',
		type: 'string',
		description: 'Optional server hostname; Coolify generates a name when this is empty',
		default: '',
		placeholder: 'my-server',
	},
	private_key_uuid: {
		apiName: 'private_key_uuid',
		displayName: 'Private Key UUID',
		type: 'string',
		description: 'UUID of the SSH private key registered with Coolify',
		default: '',
		required: true,
	},
	enable_ipv4: {
		apiName: 'enable_ipv4',
		displayName: 'Enable IPv4',
		type: 'boolean',
		description: 'Whether to enable IPv4 on the Hetzner server; enabled by default',
		default: true,
		apiDefault: true,
	},
	enable_ipv6: {
		apiName: 'enable_ipv6',
		displayName: 'Enable IPv6',
		type: 'boolean',
		description: 'Whether to enable IPv6 on the Hetzner server; enabled by default',
		default: true,
		apiDefault: true,
	},
	enable_backups: {
		apiName: 'enable_backups',
		displayName: 'Enable Backups',
		type: 'boolean',
		description:
			'Whether to enable Hetzner backups after creation, which adds 20% to the monthly server fee',
		default: false,
	},
	hetzner_ssh_key_ids: {
		apiName: 'hetzner_ssh_key_ids',
		displayName: 'Additional SSH Key IDs',
		type: 'numberList',
		description: 'Additional Hetzner SSH key IDs; this requires a token with deploy permission',
		default: [],
	},
	hetzner_firewall_ids: {
		apiName: 'hetzner_firewall_ids',
		displayName: 'Firewall IDs',
		type: 'numberList',
		description: 'Existing Hetzner firewall IDs to apply during server creation',
		default: [],
	},
	hetzner_network_ids: {
		apiName: 'hetzner_network_ids',
		displayName: 'Network IDs',
		type: 'numberList',
		description: 'Existing Hetzner network IDs to attach during server creation',
		default: [],
	},
	cloud_init_script: {
		apiName: 'cloud_init_script',
		displayName: 'Cloud-Init Script',
		type: 'string',
		description: 'Optional cloud-init YAML script; this requires a token with deploy permission',
		default: '',
	},
	instant_validate: {
		apiName: 'instant_validate',
		displayName: 'Instant Validate',
		type: 'booleanChoice',
		description:
			'Choose whether to validate the server and install Docker when it is running. Use the API default to follow the token deploy permission.',
		default: 'apiDefault',
	},
};

/** Return the create-server field contract in editor order. */
export function hetznerServerFieldSpecs(): HetznerFieldSpec[] {
	return Object.values(HETZNER_FIELDS);
}

/** Render an editor property from its documented Hetzner field definition. */
export function hetznerFieldProperty(spec: HetznerFieldSpec): INodeProperties {
	const property: INodeProperties = {
		displayName: spec.displayName,
		name: spec.apiName,
		type:
			spec.type === 'numberList' ? 'number' : spec.type === 'booleanChoice' ? 'options' : spec.type,
		default: spec.apiDefault ?? spec.default,
		description: spec.description,
	};
	if (spec.type === 'booleanChoice') {
		property.options = [
			{ name: 'Use API Default', value: 'apiDefault' },
			{ name: 'Yes', value: 'true' },
			{ name: 'No', value: 'false' },
		];
	}
	if (spec.placeholder) property.placeholder = spec.placeholder;
	if (spec.required) property.required = true;
	if (spec.type === 'numberList') {
		property.typeOptions = { multipleValues: true, multipleValueButtonText: 'Add ID' };
	}
	return property;
}

/** Resolve the current and deprecated token selectors, requiring one value. */
export function requireHetznerTokenSelectors(
	ctx: IExecuteFunctions,
	itemIndex: number,
): IDataObject {
	const tokenUuid = String(ctx.getNodeParameter('cloud_provider_token_uuid', itemIndex, '')).trim();
	const tokenId = String(ctx.getNodeParameter('cloud_provider_token_id', itemIndex, '')).trim();
	if (tokenUuid === '' && tokenId === '') {
		throw new NodeOperationError(
			ctx.getNode(),
			'Provide a Cloud Provider Token UUID or the deprecated Cloud Provider Token ID',
			{ itemIndex },
		);
	}
	const selectors: IDataObject = {};
	if (tokenUuid !== '') selectors.cloud_provider_token_uuid = tokenUuid;
	if (tokenId !== '') selectors.cloud_provider_token_id = tokenId;
	return selectors;
}

function requiredString(
	ctx: IExecuteFunctions,
	itemIndex: number,
	field: HetznerFieldSpec,
): string {
	const value = ctx.getNodeParameter(field.apiName, itemIndex, '');
	const text = typeof value === 'string' ? value.trim() : '';
	if (text === '') {
		throw new NodeOperationError(ctx.getNode(), `${field.displayName} is required`, { itemIndex });
	}
	return text;
}

function readImage(ctx: IExecuteFunctions, itemIndex: number): number {
	const value = ctx.getNodeParameter(HETZNER_FIELDS.image.apiName, itemIndex, 0);
	const image = typeof value === 'number' ? value : Number(value);
	if (!Number.isSafeInteger(image)) {
		throw new NodeOperationError(ctx.getNode(), 'Image ID must be an integer', { itemIndex });
	}
	return image;
}

/** Read an optional hostname using Coolify's upstream hostname constraints. */
function readServerName(ctx: IExecuteFunctions, itemIndex: number): string {
	const name = String(ctx.getNodeParameter(HETZNER_FIELDS.name.apiName, itemIndex, '')).trim();
	if (name === '') return '';
	const labels = name.split('.');
	const valid =
		Array.from(name).length <= 253 &&
		labels.every(
			(label) =>
				label.length >= 1 &&
				label.length <= 63 &&
				!/^-|-$/.test(label) &&
				/^[a-zA-Z0-9-]+$/.test(label),
		);
	if (!valid) {
		throw new NodeOperationError(
			ctx.getNode(),
			'Server Name must be a valid hostname of at most 253 characters',
			{ itemIndex },
		);
	}
	return name;
}

function readIntegerList(
	ctx: IExecuteFunctions,
	itemIndex: number,
	field: HetznerFieldSpec,
): number[] {
	const value = ctx.getNodeParameter(field.apiName, itemIndex, []) as unknown;
	if (!Array.isArray(value) || value.length === 0) return [];
	const ids = value.map((entry) => (typeof entry === 'number' ? entry : Number(entry)));
	if (!ids.every(Number.isSafeInteger)) {
		throw new NodeOperationError(ctx.getNode(), `${field.displayName} must contain integers`, {
			itemIndex,
		});
	}
	return ids;
}

/** Build the exact documented JSON body for `POST /servers/hetzner`. */
export function buildCreateHetznerServerBody(
	ctx: IExecuteFunctions,
	itemIndex: number,
): IDataObject {
	const body: IDataObject = {
		...requireHetznerTokenSelectors(ctx, itemIndex),
		location: requiredString(ctx, itemIndex, HETZNER_FIELDS.location),
		server_type: requiredString(ctx, itemIndex, HETZNER_FIELDS.server_type),
		image: readImage(ctx, itemIndex),
		private_key_uuid: requiredString(ctx, itemIndex, HETZNER_FIELDS.private_key_uuid),
	};

	const name = readServerName(ctx, itemIndex);
	if (name !== '') body.name = name;

	for (const field of [HETZNER_FIELDS.enable_ipv4, HETZNER_FIELDS.enable_ipv6]) {
		const value = ctx.getNodeParameter(field.apiName, itemIndex, field.apiDefault) as boolean;
		if (value !== field.apiDefault) body[field.apiName] = value;
	}

	const enableBackups = ctx.getNodeParameter(
		HETZNER_FIELDS.enable_backups.apiName,
		itemIndex,
		false,
	) as boolean;
	if (enableBackups) body.enable_backups = true;

	for (const field of [
		HETZNER_FIELDS.hetzner_ssh_key_ids,
		HETZNER_FIELDS.hetzner_firewall_ids,
		HETZNER_FIELDS.hetzner_network_ids,
	]) {
		const ids = readIntegerList(ctx, itemIndex, field);
		if (ids.length > 0) body[field.apiName] = ids;
	}

	const cloudInit = String(
		ctx.getNodeParameter(HETZNER_FIELDS.cloud_init_script.apiName, itemIndex, ''),
	).trim();
	if (cloudInit !== '') body.cloud_init_script = cloudInit;

	const instantValidate = ctx.getNodeParameter(
		HETZNER_FIELDS.instant_validate.apiName,
		itemIndex,
		'apiDefault',
	);
	if (instantValidate !== 'apiDefault') {
		body.instant_validate = instantValidate === true || instantValidate === 'true';
	}
	return body;
}
