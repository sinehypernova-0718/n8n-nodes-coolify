import type { INodeProperties } from 'n8n-workflow';

/**
 * Description of the Coolify Gitea app resource.
 */
export const giteaAppFields: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		default: 'list',
		displayOptions: {
			show: {
				resource: ['giteaApp'],
			},
		},
		options: [
			{
				name: 'List',
				value: 'list',
				description: 'List all Gitea apps for the current team and system-wide sources',
				action: 'List gitea apps',
			},
		],
	},
];
