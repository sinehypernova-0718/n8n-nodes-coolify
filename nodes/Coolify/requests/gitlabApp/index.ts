import { createGitlabAppRequest } from './createGitlabApp';
import { deleteGitlabAppRequest } from './deleteGitlabApp';
import { listGitlabAppsRequest } from './listGitlabApps';
import type { CoolifyRequestBuilder } from '../types';
import { updateGitlabAppRequest } from './updateGitlabApp';

/** Request builder registry for all documented GitLab App operations. */
export const gitlabAppRequestBuilders: Record<string, CoolifyRequestBuilder> = {
	createGitlabApp: createGitlabAppRequest,
	deleteGitlabApp: deleteGitlabAppRequest,
	list: listGitlabAppsRequest,
	updateGitlabApp: updateGitlabAppRequest,
};

export {
	buildGitLabAppBody,
	gitlabAppFieldProperty,
	gitlabAppFieldSpecs,
	GITLAB_APP_FIELDS,
	type GitLabAppFieldSpec,
} from './gitlabAppFields';
export {
	createGitlabAppRequest,
	deleteGitlabAppRequest,
	listGitlabAppsRequest,
	updateGitlabAppRequest,
};
export { requireGitlabAppId } from './parameters';
