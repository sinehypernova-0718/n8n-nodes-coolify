import { createDigitalOceanServerRequest } from './createServer';
import { getDigitalOceanImagesRequest } from './getImages';
import { getDigitalOceanRegionsRequest } from './getRegions';
import { getDigitalOceanSizesRequest } from './getSizes';
import { getDigitalOceanSshKeysRequest } from './getSshKeys';
import type { CoolifyRequestBuilder } from '../types';

/** The request builder for each documented DigitalOcean operation. */
export const digitalOceanRequestBuilders: Record<string, CoolifyRequestBuilder> = {
	createServer: createDigitalOceanServerRequest,
	getImages: getDigitalOceanImagesRequest,
	getRegions: getDigitalOceanRegionsRequest,
	getSizes: getDigitalOceanSizesRequest,
	getSshKeys: getDigitalOceanSshKeysRequest,
};

export { createDigitalOceanServerRequest } from './createServer';
export { getDigitalOceanImagesRequest } from './getImages';
export { getDigitalOceanRegionsRequest } from './getRegions';
export { getDigitalOceanSizesRequest } from './getSizes';
export { getDigitalOceanSshKeysRequest } from './getSshKeys';
export {
	buildCreateDigitalOceanServerBody,
	digitalOceanFieldProperty,
	digitalOceanServerFieldSpecs,
	DIGITAL_OCEAN_FIELDS,
	type DigitalOceanFieldSpec,
} from './digitalOceanFields';
