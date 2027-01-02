import {
	NodeOperationError,
	type IDataObject,
	type IExecuteFunctions,
	type INodeProperties,
} from 'n8n-workflow';
import { getCollectionParameter } from '../../shared/parameterResolution';

/** Published GitLab App fields accepted by the create and update endpoints. */
export interface GitLabAppFieldSpec {
	apiName:
		| 'name'
		| 'html_url'
		| 'api_url'
		| 'custom_user'
		| 'custom_port'
		| 'group_name'
		| 'client_id'
		| 'client_secret'
		| 'webhook_token'
		| 'redirect_uri'
		| 'is_system_wide';
	displayName: string;
	type: 'string' | 'number' | 'password' | 'boolean';
	description: string;
	requiredOnCreate?: boolean;
	nullable?: boolean;
	secret?: boolean;
	apiDefault?: string | number | boolean;
}

/** The exact request body property set published by Coolify v4.7.13. */
export const GITLAB_APP_FIELDS: Record<GitLabAppFieldSpec['apiName'], GitLabAppFieldSpec> = {
	name: {
		apiName: 'name',
		displayName: 'Name',
		type: 'string',
		description: 'Name of the GitLab app',
		requiredOnCreate: true,
	},
	html_url: {
		apiName: 'html_url',
		displayName: 'HTML URL',
		type: 'string',
		description: 'GitLab instance URL, such as https://gitlab.com',
		requiredOnCreate: true,
	},
	api_url: {
		apiName: 'api_url',
		displayName: 'API URL',
		type: 'string',
		description: 'GitLab API URL; defaults to the instance URL followed by /api/v4',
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
	group_name: {
		apiName: 'group_name',
		displayName: 'Group Name',
		type: 'string',
		description: 'Optional comma-separated group names to filter repositories',
		nullable: true,
	},
	client_id: {
		apiName: 'client_id',
		displayName: 'Client ID',
		type: 'string',
		description: 'GitLab OAuth Application ID',
		nullable: true,
	},
	client_secret: {
		apiName: 'client_secret',
		displayName: 'Client Secret',
		type: 'password',
		description: 'GitLab OAuth Application Secret',
		nullable: true,
		secret: true,
	},
	webhook_token: {
		apiName: 'webhook_token',
		displayName: 'Webhook Token',
		type: 'password',
		description: 'Webhook secret token; Coolify generates one when omitted on create',
		nullable: true,
		secret: true,
	},
	redirect_uri: {
		apiName: 'redirect_uri',
		displayName: 'Redirect URI',
		type: 'string',
		description: 'OAuth redirect URI registered in GitLab',
		nullable: true,
	},
	is_system_wide: {
		apiName: 'is_system_wide',
		displayName: 'System Wide',
		type: 'boolean',
		description: 'Whether this app is system-wide; only self-hosted instances store this setting',
		apiDefault: false,
	},
};

/** Return the fields accepted in a GitLab App create or update body. */
export function gitlabAppFieldSpecs(): GitLabAppFieldSpec[] {
	return Object.values(GITLAB_APP_FIELDS);
}

/** Render one GitLab App field from its shared API/editor contract. */
export function gitlabAppFieldProperty(
	spec: GitLabAppFieldSpec,
	operation: 'createGitlabApp' | 'updateGitlabApp',
): INodeProperties {
	const isCreate = operation === 'createGitlabApp';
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
			!isCreate && spec.type === 'boolean'
				? 'unchanged'
				: (spec.apiDefault ?? (spec.type === 'number' ? 0 : spec.type === 'boolean' ? false : '')),
		description: spec.description,
		displayOptions: { show: { resource: ['gitlabApp'], operation: [operation] } },
	};
	if (!isCreate && spec.type === 'boolean') {
		property.options = [
			{ name: 'Unchanged', value: 'unchanged' },
			{ name: 'Enabled', value: 'true' },
			{ name: 'Disabled', value: 'false' },
		];
	}
	if (spec.requiredOnCreate && isCreate) property.required = true;
	if (spec.secret) property.typeOptions = { password: true };
	if (spec.apiName === 'custom_port') property.typeOptions = { minValue: 1, maxValue: 65535 };
	return property;
}

function readText(
	ctx: IExecuteFunctions,
	itemIndex: number,
	field: GitLabAppFieldSpec,
	collection: string,
	isCreate: boolean,
): string | null | undefined {
	const raw =
		isCreate && field.requiredOnCreate
			? ctx.getNodeParameter(field.apiName, itemIndex, '')
			: getCollectionParameter(ctx, itemIndex, collection, field.apiName, field.apiName, '');
	if (raw === null && field.nullable) return null;
	if (typeof raw !== 'string') return undefined;
	const value = raw.trim();
	if (value === '' && field.requiredOnCreate && isCreate) {
		throw new NodeOperationError(ctx.getNode(), `${field.displayName} is required`, { itemIndex });
	}
	return value === '' ? undefined : value;
}

function readPort(
	ctx: IExecuteFunctions,
	itemIndex: number,
	collection: string,
): number | undefined {
	const value = getCollectionParameter(ctx, itemIndex, collection, 'custom_port', 'custom_port', 0);
	if (value === '' || value === 0 || value === undefined || value === null) return undefined;
	const port = typeof value === 'number' ? value : typeof value === 'string' ? Number(value) : NaN;
	if (!Number.isSafeInteger(port) || port < 1 || port > 65535) {
		throw new NodeOperationError(
			ctx.getNode(),
			'Custom Port must be an integer between 1 and 65535',
			{
				itemIndex,
			},
		);
	}
	return port;
}

/** Build a GitLab App body, omitting untouched optional fields. */
export function buildGitLabAppBody(
	ctx: IExecuteFunctions,
	itemIndex: number,
	operation: 'createGitlabApp' | 'updateGitlabApp',
): IDataObject {
	const isCreate = operation === 'createGitlabApp';
	const collection = `gitlabApp${isCreate ? 'CreateGitlabApp' : 'UpdateGitlabApp'}Options`;
	const body: IDataObject = {};

	for (const field of gitlabAppFieldSpecs()) {
		if (field.type === 'string' || field.type === 'password') {
			const value = readText(ctx, itemIndex, field, collection, isCreate);
			if (value !== undefined) body[field.apiName] = value;
			continue;
		}

		if (field.type === 'number') {
			const port = readPort(ctx, itemIndex, collection);
			if (port !== undefined) body[field.apiName] = port;
			continue;
		}

		const value = isCreate
			? getCollectionParameter(
					ctx,
					itemIndex,
					collection,
					field.apiName,
					field.apiName,
					field.apiDefault ?? false,
				)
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
			if (value === true || value === 'true') body[field.apiName] = true;
			if (value === false || value === 'false') body[field.apiName] = false;
		}
	}

	return body;
}
