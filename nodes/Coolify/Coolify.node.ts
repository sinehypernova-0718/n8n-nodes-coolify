import {
	NodeApiError,
	NodeConnectionTypes,
	NodeOperationError,
	type IDataObject,
	type IExecuteFunctions,
	type INode,
	type INodeExecutionData,
	type INodeProperties,
	type INodeType,
	type INodeTypeDescription,
} from 'n8n-workflow';

import {
	applicationFields,
	auditEventFields,
	cloudInitScriptFields,
	cloudTokenFields,
	databaseFields,
	deploymentFields,
	destinationFields,
	digitalOceanFields,
	hetznerFields,
	dnsFields,
	giteaAppFields,
	githubAppFields,
	gitlabAppFields,
} from './descriptions';
import {
	applicationRequestBuilders,
	auditEventRequestBuilders,
	cloudInitScriptRequestBuilders,
	cloudTokenRequestBuilders,
	databaseRequestBuilders,
	deploymentRequestBuilders,
	destinationRequestBuilders,
	digitalOceanRequestBuilders,
	hetznerRequestBuilders,
	dnsRequestBuilders,
	giteaAppRequestBuilders,
	githubAppRequestBuilders,
	gitlabAppRequestBuilders,
	type CoolifyRequestBuilder,
	type CoolifyRequest,
} from './requests';
import { coolifyApiRequest } from './shared/apiRequest';
import { withOperationCollectionFallback } from './shared/parameterResolution';
import {
	searchApplications,
	searchCloudInitScripts,
	searchDeployableResources,
	searchDestinations,
	searchEnvironments,
	searchGlobalDestinations,
	getEnvironments,
	getTagNames,
	searchDatabases,
	searchServices,
	searchProjects,
	searchServers,
	searchTags,
} from './searchFunctions';

/**
 * Map an error of the execution to an n8n node error.
 *
 * The shared transport already reports a failed Coolify request as a
 * `NodeApiError` and the request builders report a rejected parameter as a
 * `NodeOperationError`. Both are passed through unchanged, so the status
 * code, the Coolify message and the response body of a failed request stay
 * visible in the editor. Anything else is wrapped, so the editor never shows
 * a bare error.
 *
 * @param node The node that failed.
 * @param error The error that was caught.
 * @param itemIndex Index of the input item that failed.
 * @returns The error to report to the n8n runtime.
 */
function asNodeError(
	node: INode,
	error: unknown,
	itemIndex: number,
): NodeApiError | NodeOperationError {
	if (error instanceof NodeApiError || error instanceof NodeOperationError) {
		return error;
	}
	if (error instanceof Error) {
		return new NodeOperationError(node, error, { itemIndex });
	}

	return new NodeOperationError(node, String(error), { itemIndex });
}

/**
 * The output of a failed item when Continue On Fail is enabled.
 *
 * A failed Coolify request carries the response body of the API as the
 * context data of its `NodeApiError`, and that body is kept in the output
 * next to the error message. Some operations answer a failure with data
 * the workflow needs to continue: a DNS create answered with HTTP 409,
 * for example, reports the conflicting record in its body, and only the
 * output of this item lets a following item feed that conflict into the
 * replace operation. The error message always wins over a body field of
 * the same name, so the output keeps the shape `{ error: ... }`.
 *
 * @param error The error that was caught.
 * @returns The output of the failed item.
 */
function continueOnFailOutput(error: unknown): IDataObject {
	const message = error instanceof Error ? error.message : String(error);

	if (error instanceof NodeApiError) {
		const data: unknown = error.context?.data;
		if (isDataObject(data)) {
			return { ...data, error: message };
		}
	}

	return { error: message };
}

/**
 * The request builder registries of the resources, keyed by the value of the
 * resource parameter.
 *
 * Every resource resolves to the registry of its own operations, so an
 * operation value of one resource can never dispatch the request of another.
 */
const resourceRequestBuilders: Record<string, Record<string, CoolifyRequestBuilder>> = {
	application: applicationRequestBuilders,
	auditEvent: auditEventRequestBuilders,
	cloudInitScript: cloudInitScriptRequestBuilders,
	cloudToken: cloudTokenRequestBuilders,
	database: databaseRequestBuilders,
	deployment: deploymentRequestBuilders,
	destination: destinationRequestBuilders,
	digitalOcean: digitalOceanRequestBuilders,
	hetzner: hetznerRequestBuilders,
	dns: dnsRequestBuilders,
	giteaApp: giteaAppRequestBuilders,
	githubApp: githubAppRequestBuilders,
	gitlabApp: gitlabAppRequestBuilders,
};

/**
 * Display label of a resource, used in the error message of an operation the
 * resource does not implement.
 */
const resourceLabels: Record<string, string> = {
	application: 'Application',
	auditEvent: 'Audit Event',
	cloudInitScript: 'Cloud Init Script',
	cloudToken: 'Cloud Token',
	database: 'Database',
	deployment: 'Deployment',
	destination: 'Destination',
	digitalOcean: 'DigitalOcean',
	hetzner: 'Hetzner',
	dns: 'DNS Record',
	giteaApp: 'Gitea App',
	githubApp: 'GitHub App',
	gitlabApp: 'GitLab App',
};

/** Maximum page size documented by the Coolify audit events endpoint. */
const AUDIT_EVENT_PAGE_SIZE = 100;

/** Default number of audit events returned when Return All is disabled. */
const DEFAULT_AUDIT_EVENT_LIMIT = 50;

/**
 * Safety ceiling on the number of audit event pages a single read may fetch.
 *
 * The endpoint paginates at {@link AUDIT_EVENT_PAGE_SIZE} events per page, so
 * the bound caps a Return All read at 100,000 events. A limited read is bounded
 * by the pages its own limit requires, so a large upstream `last_page` does not
 * block a small limit. The cap is needed because the paginator is offset based:
 * a malformed or hostile response can report a `last_page` that keeps growing
 * while events are inserted, and Return All accumulates every event in memory.
 * Exceeding the cap fails the request with an actionable error; it never
 * truncates the result silently.
 */
const MAX_AUDIT_EVENT_PAGES = 1_000;

/** Type guard for object entries returned by Coolify. */
function isDataObject(value: unknown): value is IDataObject {
	return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Fetch and validate the paginated audit event list. */
async function fetchAuditEvents(
	ctx: IExecuteFunctions,
	request: CoolifyRequest,
	itemIndex: number,
	returnAll: boolean,
	limit: number,
): Promise<IDataObject[]> {
	if (!returnAll && (!Number.isSafeInteger(limit) || limit < 1)) {
		throw new NodeOperationError(ctx.getNode(), 'Limit must be a positive integer', { itemIndex });
	}

	const perPage = returnAll ? AUDIT_EVENT_PAGE_SIZE : Math.min(limit, AUDIT_EVENT_PAGE_SIZE);
	if (!returnAll) {
		const intendedPages = Math.ceil(limit / perPage);
		if (intendedPages > MAX_AUDIT_EVENT_PAGES) {
			throw new NodeOperationError(
				ctx.getNode(),
				`The requested limit needs ${intendedPages} audit event pages, more than the ${MAX_AUDIT_EVENT_PAGES}-page safety limit. Lower the limit or narrow the search and action filters.`,
				{ itemIndex },
			);
		}
	}
	const auditEvents: IDataObject[] = [];
	let page = 1;
	let lastPage: number | undefined;
	let total: number | undefined;
	const seenIds = new Set<number>();

	while (lastPage === undefined || page <= lastPage) {
		const response = await coolifyApiRequest(ctx, request.method, request.path, {
			qs: { ...request.qs, page, per_page: perPage },
			body: request.body,
			retrySafety: request.retrySafety,
		});

		if (!isDataObject(response) || !Array.isArray(response.data)) {
			throw new NodeOperationError(
				ctx.getNode(),
				'Coolify returned an invalid audit event paginator response',
				{
					itemIndex,
				},
			);
		}

		const responseLastPage = response.last_page;
		const responseTotal = response.total;
		const currentPage = response.current_page;
		if (
			typeof responseLastPage !== 'number' ||
			!Number.isSafeInteger(responseLastPage) ||
			responseLastPage < 1
		) {
			throw new NodeOperationError(
				ctx.getNode(),
				'Coolify returned an invalid audit event last_page value',
				{
					itemIndex,
				},
			);
		}
		if (
			typeof currentPage !== 'number' ||
			!Number.isSafeInteger(currentPage) ||
			currentPage < 1 ||
			currentPage !== page
		) {
			throw new NodeOperationError(
				ctx.getNode(),
				'Coolify returned an unexpected audit event page',
				{
					itemIndex,
				},
			);
		}
		if (
			typeof responseTotal !== 'number' ||
			!Number.isSafeInteger(responseTotal) ||
			responseTotal < 0 ||
			responseLastPage !== Math.max(1, Math.ceil(responseTotal / perPage))
		) {
			throw new NodeOperationError(
				ctx.getNode(),
				'Coolify returned invalid audit event pagination metadata',
				{
					itemIndex,
				},
			);
		}
		if (returnAll && responseLastPage > MAX_AUDIT_EVENT_PAGES) {
			throw new NodeOperationError(
				ctx.getNode(),
				`Coolify reports ${responseLastPage} audit event pages, more than the ${MAX_AUDIT_EVENT_PAGES}-page safety limit. Narrow the search or action filter and try again.`,
				{ itemIndex },
			);
		}

		// Audit events can be inserted while the offset-based result is read. Each
		// page must be internally consistent, but later pages may report new totals.
		lastPage = responseLastPage;
		total = responseTotal;

		const events = response.data.filter(isDataObject);
		if (events.length !== response.data.length || events.length > perPage) {
			throw new NodeOperationError(ctx.getNode(), 'Coolify returned invalid audit event entries', {
				itemIndex,
			});
		}
		if (events.length === 0 && page < lastPage) {
			throw new NodeOperationError(
				ctx.getNode(),
				'Coolify returned an empty audit event page before the reported last page',
				{ itemIndex },
			);
		}
		for (const event of events) {
			const id = event.id;
			if (typeof id !== 'number' || !Number.isSafeInteger(id)) {
				throw new NodeOperationError(
					ctx.getNode(),
					'Coolify returned an audit event without a valid id',
					{
						itemIndex,
					},
				);
			}
			if (seenIds.has(id)) continue;
			seenIds.add(id);
			if (returnAll || auditEvents.length < limit) auditEvents.push(event);
		}
		if (events.length === 0 || (!returnAll && auditEvents.length >= limit) || page >= lastPage) {
			break;
		}

		page += 1;
	}

	if (returnAll && auditEvents.length < (total ?? 0)) {
		throw new NodeOperationError(
			ctx.getNode(),
			'Coolify returned fewer audit events than its paginator reported',
			{
				itemIndex,
			},
		);
	}

	return auditEvents;
}

/**
 * The properties of the node.
 *
 * Assembled once so the execution path can tell the fields of an operation
 * collection from the root parameters without rebuilding the description.
 */
const nodeProperties: INodeProperties[] = [
	{
		displayName: 'Resource',
		name: 'resource',
		type: 'options',
		noDataExpression: true,
		options: [
			{
				name: 'Application',
				value: 'application',
				description: 'Manage the applications of a Coolify team',
			},
			{
				name: 'Audit Event',
				value: 'auditEvent',
				description: 'List the audit events of a Coolify team',
			},
			{
				name: 'Cloud Init Script',
				value: 'cloudInitScript',
				description: 'Manage the reusable cloud init scripts of a Coolify team',
			},
			{
				name: 'Cloud Token',
				value: 'cloudToken',
				description: 'Manage the cloud provider tokens of a Coolify team',
			},
			{
				name: 'Database',
				value: 'database',
				description: 'Manage the databases of a Coolify team',
			},
			{
				name: 'Deployment',
				value: 'deployment',
				description: 'Manage the deployments of a Coolify team',
			},
			{
				name: 'Destination',
				value: 'destination',
				description: 'Manage the Docker network destinations of a Coolify team',
			},
			{
				name: 'DigitalOcean',
				value: 'digitalOcean',
				description: 'Create DigitalOcean servers and retrieve provider options',
			},
			{
				name: 'DNS Record',
				value: 'dns',
				description: 'Manage the DNS records and zones of a Coolify team',
			},
			{
				name: 'Gitea App',
				value: 'giteaApp',
				description: 'List the Gitea apps available to a Coolify team',
			},
			{
				name: 'GitHub App',
				value: 'githubApp',
				description: 'Manage the GitHub Apps connected to a Coolify team',
			},
			{
				name: 'GitLab App',
				value: 'gitlabApp',
				description: 'Manage the GitLab Apps connected to a Coolify team',
			},
			{
				name: 'Hetzner',
				value: 'hetzner',
				description: 'Create Hetzner servers and retrieve provider options',
			},
		],
		default: 'application',
	},
	...applicationFields,
	...auditEventFields,
	...cloudInitScriptFields,
	...cloudTokenFields,
	...databaseFields,
	...deploymentFields,
	...destinationFields,
	...digitalOceanFields,
	...hetznerFields,
	...dnsFields,
	...giteaAppFields,
	...githubAppFields,
	...gitlabAppFields,
];

export class Coolify implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Coolify',
		name: 'coolify',
		// Themed icon form: n8n expects a light and a dark variant. The package
		// ships a single theme-neutral asset, so both variants point at it.
		// The path is relative to this file (nodes/Coolify/).
		icon: { light: 'file:../../icons/coolify.svg', dark: 'file:../../icons/coolify.svg' },
		group: ['input'],
		version: [1, 2],
		subtitle: '={{$parameter["operation"]}}',
		description:
			'Interact with the Coolify API to manage infrastructure, deployments, and related resources through n8n workflows.',
		defaults: {
			name: 'Coolify',
		},
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [
			{
				name: 'coolifyApi',
				required: true,
			},
		],
		properties: nodeProperties,
	};
	methods = {
		listSearch: {
			searchApplications,
			searchDatabases,
			searchServices,
			searchProjects,
			searchServers,
			searchTags,
			searchCloudInitScripts,
			searchDeployableResources,
			searchDestinations,
			searchGlobalDestinations,
			searchEnvironments,
		},
		loadOptions: { getEnvironments, getTagNames },
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];

		for (let i = 0; i < items.length; i++) {
			try {
				const resource = this.getNodeParameter('resource', i) as string;
				const operation = this.getNodeParameter('operation', i) as string;

				const requestBuilders = resourceRequestBuilders[resource];
				if (!requestBuilders) {
					throw new NodeOperationError(
						this.getNode(),
						`The resource "${resource}" is not implemented yet`,
						{ itemIndex: i },
					);
				}

				const buildRequest = requestBuilders[operation];
				if (!buildRequest) {
					throw new NodeOperationError(
						this.getNode(),
						`The ${resourceLabels[resource] ?? resource} operation "${operation}" is not implemented yet`,
						{ itemIndex: i },
					);
				}

				const requestContext = withOperationCollectionFallback(this, nodeProperties);
				const request = await buildRequest.call(requestContext, i);

				if (resource === 'auditEvent' && operation === 'list') {
					const returnAll = requestContext.getNodeParameter('returnAll', i, false) as boolean;
					const limit = requestContext.getNodeParameter(
						'limit',
						i,
						DEFAULT_AUDIT_EVENT_LIMIT,
					) as number;
					const auditEvents = await fetchAuditEvents(requestContext, request, i, returnAll, limit);

					returnData.push(
						...this.helpers.constructExecutionMetaData(this.helpers.returnJsonArray(auditEvents), {
							itemData: { item: i },
						}),
					);
					continue;
				}

				const response = await coolifyApiRequest(this, request.method, request.path, {
					qs: request.qs,
					body: request.body,
					retrySafety: request.retrySafety,
				});

				const responseData = (Array.isArray(response) ? response : [response]).filter(isDataObject);

				returnData.push(
					...this.helpers.constructExecutionMetaData(this.helpers.returnJsonArray(responseData), {
						itemData: { item: i },
					}),
				);
			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push(
						...this.helpers.constructExecutionMetaData(
							this.helpers.returnJsonArray(continueOnFailOutput(error)),
							{ itemData: { item: i } },
						),
					);
					continue;
				}
				throw asNodeError(this.getNode(), error, i);
			}
		}

		return [returnData];
	}
}
