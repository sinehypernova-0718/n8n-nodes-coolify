import type { INodeProperties } from 'n8n-workflow';
import { groupOptionalParameters } from '../parameterCollections';
import { gitlabAppFieldProperty, gitlabAppFieldSpecs } from '../../requests/gitlabApp';

const CREATE_OPERATION = 'createGitlabApp';
const UPDATE_OPERATION = 'updateGitlabApp';

function gitlabAppBodyFields(
	operation: typeof CREATE_OPERATION | typeof UPDATE_OPERATION,
): INodeProperties[] {
	return gitlabAppFieldSpecs().map((field) => gitlabAppFieldProperty(field, operation));
}

const gitlabAppProperties: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		default: 'list',
		displayOptions: { show: { resource: ['gitlabApp'] } },
		options: [
			{
				name: 'Create',
				value: CREATE_OPERATION,
				description: 'Create a GitLab App source for the current team',
				action: 'Create source',
			},
			{
				name: 'Delete',
				value: 'deleteGitlabApp',
				description:
					'Delete a GitLab App source that is not used by applications. The deletion is permanent.',
				action: 'Delete source',
			},
			{
				name: 'List',
				value: 'list',
				description: 'List GitLab App sources available to the current team',
				action: 'List sources',
			},
			{
				name: 'Update',
				value: UPDATE_OPERATION,
				description: 'Update selected fields of a GitLab App source',
				action: 'Update source',
			},
		],
	},
	// ---- gitlabApp:deleteGitlabApp ----
	{
		displayName: 'GitLab App ID',
		name: 'gitlabAppId',
		type: 'number',
		default: 0,
		required: true,
		description: 'Numeric ID of the GitLab App source',
		displayOptions: { show: { resource: ['gitlabApp'], operation: ['deleteGitlabApp'] } },
	},
	{
		displayName: 'Deleting a GitLab App fails while any application uses it.',
		name: 'notice',
		type: 'notice',
		default: '',
		displayOptions: { show: { resource: ['gitlabApp'], operation: ['deleteGitlabApp'] } },
	},
	// ---- gitlabApp:createGitlabApp ----
	...gitlabAppBodyFields(CREATE_OPERATION),
	// ---- gitlabApp:updateGitlabApp ----
	{
		displayName: 'GitLab App ID',
		name: 'gitlabAppId',
		type: 'number',
		default: 0,
		required: true,
		description: 'Numeric ID of the GitLab App source',
		displayOptions: { show: { resource: ['gitlabApp'], operation: [UPDATE_OPERATION] } },
	},
	...gitlabAppBodyFields(UPDATE_OPERATION),
];

/** Description and editor fields for the Coolify GitLab App resource. */
export const gitlabAppFields = groupOptionalParameters(gitlabAppProperties, 'gitlabApp');
