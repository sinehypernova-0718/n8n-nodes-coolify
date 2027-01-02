import { createHetznerServerRequest } from './createServer';
import { getHetznerFirewallsRequest } from './getFirewalls';
import { getHetznerImagesRequest } from './getImages';
import { getHetznerLocationsRequest } from './getLocations';
import { getHetznerNetworksRequest } from './getNetworks';
import { getHetznerServerTypesRequest } from './getServerTypes';
import { getHetznerSshKeysRequest } from './getSshKeys';
import type { CoolifyRequestBuilder } from '../types';

/** Request builder for every documented Hetzner operation. */
export const hetznerRequestBuilders: Record<string, CoolifyRequestBuilder> = {
	createServer: createHetznerServerRequest,
	getFirewalls: getHetznerFirewallsRequest,
	getImages: getHetznerImagesRequest,
	getLocations: getHetznerLocationsRequest,
	getNetworks: getHetznerNetworksRequest,
	getServerTypes: getHetznerServerTypesRequest,
	getSshKeys: getHetznerSshKeysRequest,
};

export { createHetznerServerRequest } from './createServer';
export { getHetznerFirewallsRequest } from './getFirewalls';
export { getHetznerImagesRequest } from './getImages';
export { getHetznerLocationsRequest } from './getLocations';
export { getHetznerNetworksRequest } from './getNetworks';
export { getHetznerServerTypesRequest } from './getServerTypes';
export { getHetznerSshKeysRequest } from './getSshKeys';
export {
	buildCreateHetznerServerBody,
	hetznerFieldProperty,
	hetznerServerFieldSpecs,
	requireHetznerTokenSelectors,
	HETZNER_FIELDS,
	type HetznerFieldSpec,
	type HetznerFieldType,
} from './hetznerFields';
