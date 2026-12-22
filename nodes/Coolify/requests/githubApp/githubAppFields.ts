import {
	NodeOperationError,
	type IDataObject,
	type IExecuteFunctions,
	type INodeProperties,
} from 'n8n-workflow';
import { getCollectionParameter } from '../../shared/parameterResolution';

/** Published GitHub App body fields, with create requiredness aligned to Coolify v4.7.13. */
export interface GitHubAppFieldSpec {
	apiName:
		| 'name'
		| 'organization'
		| 'api_url'
		| 'html_url'
		| 'custom_user'
		| 'custom_port'
		| 'app_id'
		| 'installation_id'
		| 'client_id'
		| 'client_secret'
		| 'webhook_secret'
		| 'private_key_uuid'
		| 'is_system_wide';
	displayName: string;
	type: 'string' | 'number' | 'password' | 'boolean';
	description: string;
	requiredOnCreate?: boolean;
	secret?: boolean;
	apiDefault?: string | number | boolean;
}

/** The exact body property set documented by Coolify v4.7.13. */
export const GITHUB_APP_FIELDS: Record<GitHubAppFieldSpec['apiName'], GitHubAppFieldSpec> = {
	name: {
		apiName: 'name',
		displayName: 'Name',
		type: 'string',
		description: 'Name of the GitHub app',
		requiredOnCreate: true,
	},
	organization: {
		apiName: 'organization',
		displayName: 'Organization',
		type: 'string',
		description:
			'Organization associated with the GitHub app; use an expression that resolves to null to clear it',
	},
	api_url: {
		apiName: 'api_url',
		displayName: 'API URL',
		type: 'string',
		description: 'GitHub API URL, such as https://api.github.com',
	},
	html_url: {
		apiName: 'html_url',
		displayName: 'HTML URL',
		type: 'string',
		description: 'GitHub HTML URL, such as https://github.com',
		requiredOnCreate: true,
	},
	custom_user: {
		apiName: 'custom_user',
		displayName: 'Custom User',
		type: 'string',
		description: 'Custom user for SSH access',
		apiDefault: 'git',
	},
	custom_port: {
		apiName: 'custom_port',
		displayName: 'Custom Port',
		type: 'number',
		description: 'Custom port for SSH access',
		apiDefault: 22,
	},
	app_id: {
		apiName: 'app_id',
		displayName: 'GitHub App ID',
		type: 'number',
		description: 'GitHub App ID from GitHub',
		requiredOnCreate: true,
	},
	installation_id: {
		apiName: 'installation_id',
		displayName: 'Installation ID',
		type: 'number',
		description: 'GitHub Installation ID',
		requiredOnCreate: true,
	},
	client_id: {
		apiName: 'client_id',
		displayName: 'Client ID',
		type: 'string',
		description: 'GitHub OAuth App Client ID',
		requiredOnCreate: true,
	},
	client_secret: {
		apiName: 'client_secret',
		displayName: 'Client Secret',
		type: 'password',
		description: 'GitHub OAuth App Client Secret',
		requiredOnCreate: true,
		secret: true,
	},
	webhook_secret: {
		apiName: 'webhook_secret',
		displayName: 'Webhook Secret',
		type: 'password',
		description: 'GitHub webhook secret',
		requiredOnCreate: true,
		secret: true,
	},
	private_key_uuid: {
		apiName: 'private_key_uuid',
		displayName: 'Private Key UUID',
		type: 'string',
		description: 'UUID of an existing private key for GitHub App authentication',
		requiredOnCreate: true,
	},
	is_system_wide: {
		apiName: 'is_system_wide',
		displayName: 'System Wide',
		type: 'boolean',
		description:
			'Whether this app is system-wide. Coolify v4.7.13 only stores this setting on self-hosted instances.',
		apiDefault: false,
	},
};

/** Return the fields accepted in a GitHub App create or update request body. */
export function githubAppFieldSpecs(): GitHubAppFieldSpec[] {
	return Object.values(GITHUB_APP_FIELDS);
}

/** Render one GitHub App field from its shared API/editor contract. */
export function githubAppFieldProperty(
	spec: GitHubAppFieldSpec,
	operation: 'createGithubApp' | 'updateGithubApp',
): INodeProperties {
	const isCreate = operation === 'createGithubApp';
	const updateBooleanOptions = [
		{ name: 'Unchanged', value: 'unchanged' },
		{ name: 'Enabled', value: 'true' },
		{ name: 'Disabled', value: 'false' },
	];
	const property: INodeProperties = {
		displayName: spec.displayName,
		name: spec.apiName,
		type:
			spec.type === 'password'
				? 'string'
				: !isCreate && spec.type === 'boolean'
					? 'options'
					: spec.type,
		default:
			spec.type === 'number' ? 0 : spec.type === 'boolean' ? (isCreate ? false : 'unchanged') : '',
		description: spec.description,
		displayOptions: { show: { resource: ['githubApp'], operation: [operation] } },
	};
	if (!isCreate && spec.type === 'boolean') property.options = updateBooleanOptions;
	if (spec.requiredOnCreate && isCreate) property.required = true;
	if (spec.secret) property.typeOptions = { password: true };
	if (spec.apiDefault !== undefined && isCreate) property.default = spec.apiDefault;
	if (spec.apiName === 'custom_port') property.typeOptions = { minValue: 1, maxValue: 65535 };
	return property;
}

function readText(ctx: IExecuteFunctions, itemIndex: number, field: GitHubAppFieldSpec): string {
	const value = ctx.getNodeParameter(field.apiName, itemIndex, '') as unknown;
	return typeof value === 'string' ? value.trim() : '';
}

function readOptionalText(
	ctx: IExecuteFunctions,
	itemIndex: number,
	field: GitHubAppFieldSpec,
	collection: string,
): string | null {
	const value = getCollectionParameter(
		ctx,
		itemIndex,
		collection,
		field.apiName,
		field.apiName,
		'',
	);
	if (field.apiName === 'organization' && value === null) return null;
	return typeof value === 'string' ? value.trim() : '';
}

function readRequiredText(
	ctx: IExecuteFunctions,
	itemIndex: number,
	field: GitHubAppFieldSpec,
): string {
	const value = readText(ctx, itemIndex, field);
	if (value === '') {
		throw new NodeOperationError(ctx.getNode(), `${field.displayName} is required`, { itemIndex });
	}
	return value;
}

function readNumber(
	ctx: IExecuteFunctions,
	itemIndex: number,
	field: GitHubAppFieldSpec,
	collection: string,
): number | undefined {
	const value = getCollectionParameter(ctx, itemIndex, collection, field.apiName, field.apiName, 0);
	if (value === '' || value === undefined || value === null || value === 0) return undefined;
	const number =
		typeof value === 'number' ? value : typeof value === 'string' ? Number(value) : NaN;
	if (!Number.isSafeInteger(number)) {
		throw new NodeOperationError(ctx.getNode(), `${field.displayName} must be an integer`, {
			itemIndex,
		});
	}
	return number;
}

/** Build a GitHub App body, omitting untouched optional fields. */
export function buildGitHubAppBody(
	ctx: IExecuteFunctions,
	itemIndex: number,
	operation: 'createGithubApp' | 'updateGithubApp',
): IDataObject {
	const isCreate = operation === 'createGithubApp';
	const collection = `githubApp${isCreate ? 'CreateGithubApp' : 'UpdateGithubApp'}Options`;
	const body: IDataObject = {};

	for (const field of githubAppFieldSpecs()) {
		if (field.type === 'string' || field.type === 'password') {
			const value =
				isCreate && field.requiredOnCreate
					? readRequiredText(ctx, itemIndex, field)
					: readOptionalText(ctx, itemIndex, field, collection);
			if (value !== '') body[field.apiName] = value;
			continue;
		}

		if (field.type === 'number') {
			if (isCreate && field.requiredOnCreate) {
				const value = ctx.getNodeParameter(field.apiName, itemIndex, 0) as unknown;
				const number =
					typeof value === 'number' ? value : typeof value === 'string' ? Number(value) : NaN;
				if (!Number.isSafeInteger(number) || number < 1) {
					throw new NodeOperationError(
						ctx.getNode(),
						`${field.displayName} must be a positive integer`,
						{
							itemIndex,
						},
					);
				}
				if (field.apiName === 'custom_port' && (number < 1 || number > 65535)) {
					throw new NodeOperationError(ctx.getNode(), 'Custom Port must be between 1 and 65535', {
						itemIndex,
					});
				}
				body[field.apiName] = number;
			} else {
				const number = readNumber(ctx, itemIndex, field, collection);
				if (
					field.apiName === 'custom_port' &&
					number !== undefined &&
					(number < 1 || number > 65535)
				) {
					throw new NodeOperationError(ctx.getNode(), 'Custom Port must be between 1 and 65535', {
						itemIndex,
					});
				}
				if (number !== undefined) body[field.apiName] = number;
			}
			continue;
		}

		if (field.apiName === 'is_system_wide') {
			const value = isCreate
				? (ctx.getNodeParameter(field.apiName, itemIndex, field.apiDefault ?? false) as boolean)
				: getCollectionParameter(
						ctx,
						itemIndex,
						collection,
						field.apiName,
						field.apiName,
						'unchanged',
					);
			if (isCreate && value === true) body[field.apiName] = true;
			if (!isCreate && value !== 'unchanged') {
				if (value === 'true' || value === true) body[field.apiName] = true;
				if (value === 'false' || value === false) body[field.apiName] = false;
			}
		}
	}

	return body;
}
