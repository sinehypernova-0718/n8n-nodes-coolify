import type { IExecuteFunctions } from 'n8n-workflow';
import type { CoolifyRequest } from '../types';
import { buildGitLabAppBody } from './gitlabAppFields';
import { requireGitlabAppId } from './parameters';

/** Build a partial update request for a GitLab App. */
export async function updateGitlabAppRequest(
	this: IExecuteFunctions,
	itemIndex: number,
): Promise<CoolifyRequest> {
	return {
		method: 'PATCH',
		path: `gitlab-apps/${requireGitlabAppId(this, itemIndex)}`,
		body: buildGitLabAppBody(this, itemIndex, 'updateGitlabApp'),
	};
}
