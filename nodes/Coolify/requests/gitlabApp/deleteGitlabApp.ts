import type { IExecuteFunctions } from 'n8n-workflow';
import type { CoolifyRequest } from '../types';
import { requireGitlabAppId } from './parameters';

/** Build the request that deletes a GitLab App that is not in use. */
export async function deleteGitlabAppRequest(
	this: IExecuteFunctions,
	itemIndex: number,
): Promise<CoolifyRequest> {
	return {
		method: 'DELETE',
		path: `gitlab-apps/${requireGitlabAppId(this, itemIndex)}`,
	};
}
