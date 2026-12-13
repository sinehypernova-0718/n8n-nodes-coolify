/**
 * The field contract of the DigitalOcean endpoints.
 *
 * The published OpenAPI specification (Coolify `v4.7.10`) publishes no
 * request body for `POST /servers/digitalocean`, so this contract is sourced
 * from the upstream controller at the same tag: its `$allowedFields` list is
 * the boundary of what may be sent, its validators define requiredness
 * (`cloud_provider_token_uuid` and `cloud_provider_token_id` are
 * `required_without` each other), and its defaults define the omission
 * rules below (`enable_ipv6`/`monitoring` default to `true` when omitted,
 * while an omitted `instant_validate` falls back to whether the token has
 * deploy ability - which is why the builder always sends it explicitly).
 * The server `name` constraints (`max:253`, RFC 1123 hostname) are mirrored
 * locally; `cloud_init_script` YAML/bash validity is deliberately left to
 * the API, which parses it with a full YAML parser.
 */
import {
	NodeOperationError,
	type IDataObject,
	type IExecuteFunctions,
	type INodeProperties,
} from 'n8n-workflow';

/** The editor control used by a DigitalOcean server request field. */
export type DigitalOceanFieldType = 'string' | 'boolean' | 'numberList' | 'image';

/** The API and editor contract of one DigitalOcean server field. */
export interface DigitalOceanFieldSpec {
	/** API field name and corresponding n8n parameter name. */
	apiName:
		| 'cloud_provider_token_uuid'
		| 'cloud_provider_token_id'
		| 'region'
		| 'size'
		| 'image'
		| 'private_key_uuid'
		| 'name'
		| 'enable_ipv6'
		| 'monitoring'
		| 'digitalocean_ssh_key_ids'
		| 'cloud_init_script'
		| 'instant_validate';
	displayName: string;
	type: DigitalOceanFieldType;
	description: string;
	default: string | boolean | number[];
	/** Default applied by the Coolify controller when this optional boolean is omitted. */
	apiDefault?: boolean;
	required?: boolean;
	placeholder?: string;
}

/** Field contract shared by the DigitalOcean editor fields and request builder. */
export const DIGITAL_OCEAN_FIELDS: Record<DigitalOceanFieldSpec['apiName'], DigitalOceanFieldSpec> =
	{
		cloud_provider_token_uuid: {
			apiName: 'cloud_provider_token_uuid',
			displayName: 'Cloud Provider Token UUID',
			type: 'string',
			description: 'Preferred UUID of the DigitalOcean cloud provider token',
			default: '',
		},
		cloud_provider_token_id: {
			apiName: 'cloud_provider_token_id',
			displayName: 'Cloud Provider Token ID (Deprecated)',
			type: 'string',
			description: 'Legacy cloud provider token ID for backward compatibility',
			default: '',
		},
		region: {
			apiName: 'region',
			displayName: 'Region',
			type: 'string',
			description: 'DigitalOcean region slug, such as nyc3',
			default: '',
			required: true,
			placeholder: 'nyc3',
		},
		size: {
			apiName: 'size',
			displayName: 'Size',
			type: 'string',
			description: 'DigitalOcean Droplet size slug, such as s-1vcpu-1gb',
			default: '',
			required: true,
			placeholder: 's-1vcpu-1gb',
		},
		image: {
			apiName: 'image',
			displayName: 'Image',
			type: 'image',
			description: 'DigitalOcean image slug or numeric image ID from Get Images',
			default: '',
			required: true,
			placeholder: 'ubuntu-24-04-x64 or an image ID',
		},
		private_key_uuid: {
			apiName: 'private_key_uuid',
			displayName: 'Private Key UUID',
			type: 'string',
			description: 'UUID of the private SSH key registered with Coolify',
			default: '',
			required: true,
		},
		name: {
			apiName: 'name',
			displayName: 'Server Name',
			type: 'string',
			description:
				'Optional hostname for the server, up to 253 characters; Coolify generates one when omitted',
			default: '',
			placeholder: 'coolify-server',
		},
		enable_ipv6: {
			apiName: 'enable_ipv6',
			displayName: 'Enable IPv6',
			type: 'boolean',
			description:
				'Whether to enable IPv6 on the DigitalOcean Droplet. Coolify enables IPv6 when this field is omitted.',
			default: true,
			apiDefault: true,
		},
		monitoring: {
			apiName: 'monitoring',
			displayName: 'Enable Monitoring',
			type: 'boolean',
			description:
				'Whether to install the DigitalOcean monitoring agent. Coolify enables monitoring when this field is omitted.',
			default: true,
			apiDefault: true,
		},
		digitalocean_ssh_key_ids: {
			apiName: 'digitalocean_ssh_key_ids',
			displayName: 'Additional SSH Key IDs',
			type: 'numberList',
			description: 'Numeric DigitalOcean SSH key IDs to add; get available IDs with Get SSH Keys',
			default: [],
		},
		cloud_init_script: {
			apiName: 'cloud_init_script',
			displayName: 'Cloud Init Script',
			type: 'string',
			description:
				'Optional cloud-init script to run when the Droplet starts; Coolify validates it as YAML or a bash script',
			default: '',
		},
		instant_validate: {
			apiName: 'instant_validate',
			displayName: 'Instant Validate',
			type: 'boolean',
			description:
				'Whether to validate the new server immediately. Sent explicitly, so switching it off stops Coolify from applying its deploy-permission default.',
			default: false,
		},
	};

/** Return the fields in the request body contract. */
export function digitalOceanServerFieldSpecs(): DigitalOceanFieldSpec[] {
	return Object.values(DIGITAL_OCEAN_FIELDS);
}

/** Render a DigitalOcean field from its API field contract. */
export function digitalOceanFieldProperty(spec: DigitalOceanFieldSpec): INodeProperties {
	const type = spec.type === 'numberList' ? 'number' : spec.type === 'image' ? 'string' : spec.type;
	const property: INodeProperties = {
		displayName: spec.displayName,
		name: spec.apiName,
		type,
		default: spec.apiDefault ?? spec.default,
		description: spec.description,
	};
	if (spec.placeholder) property.placeholder = spec.placeholder;
	if (spec.required) property.required = true;
	if (spec.type === 'numberList') {
		property.typeOptions = {
			...property.typeOptions,
			multipleValues: true,
			multipleValueButtonText: 'Add SSH Key ID',
		};
	}
	return property;
}

/** Resolve both documented token selectors, requiring at least one non-empty value. */
export function requireDigitalOceanTokenSelectors(
	ctx: IExecuteFunctions,
	itemIndex: number,
): IDataObject {
	const tokenUuid = String(
		ctx.getNodeParameter(DIGITAL_OCEAN_FIELDS.cloud_provider_token_uuid.apiName, itemIndex, ''),
	).trim();
	const legacyTokenId = String(
		ctx.getNodeParameter(DIGITAL_OCEAN_FIELDS.cloud_provider_token_id.apiName, itemIndex, ''),
	).trim();

	if (tokenUuid === '' && legacyTokenId === '') {
		throw new NodeOperationError(
			ctx.getNode(),
			'Provide a Cloud Provider Token UUID or the deprecated Cloud Provider Token ID',
			{ itemIndex },
		);
	}

	const selectors: IDataObject = {};
	if (tokenUuid !== '')
		selectors[DIGITAL_OCEAN_FIELDS.cloud_provider_token_uuid.apiName] = tokenUuid;
	if (legacyTokenId !== '') {
		selectors[DIGITAL_OCEAN_FIELDS.cloud_provider_token_id.apiName] = legacyTokenId;
	}
	return selectors;
}

function requiredString(
	ctx: IExecuteFunctions,
	itemIndex: number,
	field: DigitalOceanFieldSpec,
): string {
	const value = ctx.getNodeParameter(field.apiName, itemIndex, '');
	const text = typeof value === 'string' ? value.trim() : '';
	if (text === '') {
		throw new NodeOperationError(ctx.getNode(), `${field.displayName} is required`, { itemIndex });
	}
	return text;
}

function readImage(ctx: IExecuteFunctions, itemIndex: number): string | number {
	const value = ctx.getNodeParameter(DIGITAL_OCEAN_FIELDS.image.apiName, itemIndex, '');
	if (typeof value === 'number' && Number.isSafeInteger(value)) return value;
	if (typeof value === 'string') {
		const image = value.trim();
		if (image !== '') {
			if (/^\d+$/.test(image)) {
				const id = Number(image);
				if (Number.isSafeInteger(id)) return id;
			}
			return image;
		}
	}
	throw new NodeOperationError(ctx.getNode(), 'Image is required', { itemIndex });
}

/** Maximum total length of a server name, mirroring the upstream `ValidHostname` rule. */
const SERVER_NAME_MAX_LENGTH = 253;

/** Maximum length of one dot-separated label of a server name, mirroring `ValidHostname`. */
const SERVER_NAME_LABEL_MAX_LENGTH = 63;

/**
 * Read the optional server name, mirroring the upstream RFC 1123 hostname
 * rule (`max:253`, labels of 1-63 letters/digits/hyphens that neither start
 * nor end with a hyphen, no leading/trailing or consecutive dots), so an
 * invalid name fails locally instead of as an API validation error.
 *
 * @param ctx The execution context of the node.
 * @param itemIndex Index of the input item the request belongs to.
 * @returns The trimmed server name, or an empty string when unset.
 */
function readServerName(ctx: IExecuteFunctions, itemIndex: number): string {
	const name = String(
		ctx.getNodeParameter(DIGITAL_OCEAN_FIELDS.name.apiName, itemIndex, ''),
	).trim();
	if (name === '') return '';

	const fail = (): never => {
		throw new NodeOperationError(
			ctx.getNode(),
			`Server Name must be a valid hostname of at most ${SERVER_NAME_MAX_LENGTH} characters`,
			{ itemIndex },
		);
	};

	if (Array.from(name).length > SERVER_NAME_MAX_LENGTH) fail();
	if (name.startsWith('.') || name.endsWith('.') || name.includes('..')) fail();
	for (const label of name.split('.')) {
		const labelLength = Array.from(label).length;
		if (labelLength < 1 || labelLength > SERVER_NAME_LABEL_MAX_LENGTH) fail();
		if (label.startsWith('-') || label.endsWith('-')) fail();
		if (!/^[a-zA-Z0-9-]+$/.test(label)) fail();
	}

	return name;
}

/** Build the JSON request body for the Coolify DigitalOcean server endpoint. */
export function buildCreateDigitalOceanServerBody(
	ctx: IExecuteFunctions,
	itemIndex: number,
): IDataObject {
	const body: IDataObject = {
		...requireDigitalOceanTokenSelectors(ctx, itemIndex),
		region: requiredString(ctx, itemIndex, DIGITAL_OCEAN_FIELDS.region),
		size: requiredString(ctx, itemIndex, DIGITAL_OCEAN_FIELDS.size),
		image: readImage(ctx, itemIndex),
		private_key_uuid: requiredString(ctx, itemIndex, DIGITAL_OCEAN_FIELDS.private_key_uuid),
	};

	const name = readServerName(ctx, itemIndex);
	if (name !== '') body[DIGITAL_OCEAN_FIELDS.name.apiName] = name;

	for (const field of [DIGITAL_OCEAN_FIELDS.enable_ipv6, DIGITAL_OCEAN_FIELDS.monitoring]) {
		const value = ctx.getNodeParameter(field.apiName, itemIndex, field.apiDefault) as boolean;
		if (value !== field.apiDefault) body[field.apiName] = value;
	}

	const sshKeyIds = ctx.getNodeParameter(
		DIGITAL_OCEAN_FIELDS.digitalocean_ssh_key_ids.apiName,
		itemIndex,
		[],
	) as unknown;
	if (Array.isArray(sshKeyIds) && sshKeyIds.length > 0) {
		const ids = sshKeyIds.map((value) => (typeof value === 'number' ? value : Number(value)));
		if (!ids.every(Number.isSafeInteger)) {
			throw new NodeOperationError(ctx.getNode(), 'Additional SSH Key IDs must be integers', {
				itemIndex,
			});
		}
		body[DIGITAL_OCEAN_FIELDS.digitalocean_ssh_key_ids.apiName] = ids;
	}

	const cloudInit = String(
		ctx.getNodeParameter(DIGITAL_OCEAN_FIELDS.cloud_init_script.apiName, itemIndex, ''),
	).trim();
	if (cloudInit !== '') body[DIGITAL_OCEAN_FIELDS.cloud_init_script.apiName] = cloudInit;

	// Always sent explicitly: when omitted, Coolify defaults instant_validate to
	// whether the token has deploy ability, so omitting `false` would still
	// validate a server the user chose not to validate.
	const instantValidate = ctx.getNodeParameter(
		DIGITAL_OCEAN_FIELDS.instant_validate.apiName,
		itemIndex,
		false,
	) as boolean;
	body[DIGITAL_OCEAN_FIELDS.instant_validate.apiName] = instantValidate;

	return body;
}
