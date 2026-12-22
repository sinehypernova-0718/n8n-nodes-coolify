import type { INodeProperties } from 'n8n-workflow';
import { groupOptionalParameters } from '../parameterCollections';
import { githubAppFieldProperty, githubAppFieldSpecs } from '../../requests/githubApp';

const CREATE_OPERATION = 'createGithubApp';
const UPDATE_OPERATION = 'updateGithubApp';

function githubAppBodyFields(
	operation: typeof CREATE_OPERATION | typeof UPDATE_OPERATION,
): INodeProperties[] {
	return githubAppFieldSpecs().map((field) => githubAppFieldProperty(field, operation));
}

const githubAppProperties: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		default: 'list',
		displayOptions: { show: { resource: ['githubApp'] } },
		options: [
			{
				name: 'Create',
				value: CREATE_OPERATION,
				description: 'Create a GitHub App source for the current team',
				action: 'Create source',
			},
			{
				name: 'Delete',
				value: 'deleteGithubApp',
				description:
					'Delete a GitHub App source. The API rejects deletion while applications use it.',
				action: 'Delete source',
			},
			{
				name: 'List',
				value: 'list',
				description: 'List GitHub App sources available to the current team',
				action: 'List sources',
			},
			{
				name: 'Load Branches For a GitHub Repository',
				value: 'loadGithubRepositoryBranches',
				description: 'Load branches from a repository available to a GitHub App',
				action: 'Load branches',
			},
			{
				name: 'Load Repositories For a GitHub App',
				value: 'loadGithubAppRepositories',
				description: 'Load repositories available to a GitHub App installation',
				action: 'Load repositories',
			},
			{
				name: 'Update',
				value: UPDATE_OPERATION,
				description: 'Update selected fields of a GitHub App source',
				action: 'Update source',
			},
		],
	},
	{
		displayName: 'Coolify GitHub App ID',
		name: 'githubAppId',
		type: 'number',
		default: 0,
		required: true,
		description: 'Numeric ID of the GitHub App source',
		displayOptions: {
			show: {
				resource: ['githubApp'],
				operation: [
					'deleteGithubApp',
					'loadGithubAppRepositories',
					'loadGithubRepositoryBranches',
					UPDATE_OPERATION,
				],
			},
		},
	},
	{
		displayName: 'Owner',
		name: 'owner',
		type: 'string',
		default: '',
		required: true,
		description: 'Owner of the GitHub repository',
		displayOptions: {
			show: { resource: ['githubApp'], operation: ['loadGithubRepositoryBranches'] },
		},
	},
	{
		displayName: 'Repository',
		name: 'repo',
		type: 'string',
		default: '',
		required: true,
		description: 'Name of the GitHub repository',
		displayOptions: {
			show: { resource: ['githubApp'], operation: ['loadGithubRepositoryBranches'] },
		},
	},
	{
		displayName: 'Only GitHub Apps that are not used by applications can be deleted.',
		name: 'notice',
		type: 'notice',
		default: '',
		displayOptions: { show: { resource: ['githubApp'], operation: ['deleteGithubApp'] } },
	},
	...githubAppBodyFields(CREATE_OPERATION),
	...githubAppBodyFields(UPDATE_OPERATION),
];

/** Description and editor fields for the Coolify GitHub App resource. */
export const githubAppFields = groupOptionalParameters(githubAppProperties, 'githubApp');
