import { listGiteaAppsRequest } from './listGiteaApps';
import type { CoolifyRequestBuilder } from '../types';

/**
 * The request builder of every Gitea app operation.
 */
export const giteaAppRequestBuilders: Record<string, CoolifyRequestBuilder> = {
	list: listGiteaAppsRequest,
};

export { listGiteaAppsRequest } from './listGiteaApps';
