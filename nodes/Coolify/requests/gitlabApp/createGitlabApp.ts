import type { IExecuteFunctions } from 'n8n-workflow';
import type { CoolifyRequest } from '../types';
import { buildGitLabAppBody } from './gitlabAppFields';

/** Build the request that creates a GitLab App source. */
export async function createGitlabAppRequest(
	this: IExecuteFunctions,
	itemIndex: number,
): Promise<CoolifyRequest> {
	return {
		method: 'POST',
		path: 'gitlab-apps',
		body: buildGitLabAppBody(this, itemIndex, 'createGitlabApp'),
	};
}
