import { createApplicationDnsRecordRequest } from './createApplicationDnsRecord';
import { createServiceDnsRecordRequest } from './createServiceDnsRecord';
import { getApplicationDnsRequest } from './getApplicationDns';
import { getServiceDnsRequest } from './getServiceDns';
import { listDnsZonesRequest } from './listDnsZones';
import { releaseApplicationDnsRecordRequest } from './releaseApplicationDnsRecord';
import { releaseServiceDnsRecordRequest } from './releaseServiceDnsRecord';
import { replaceApplicationDnsRecordRequest } from './replaceApplicationDnsRecord';
import { replaceServiceDnsRecordRequest } from './replaceServiceDnsRecord';
import type { CoolifyRequestBuilder } from '../types';

/**
 * The request builder of every DNS operation.
 *
 * The map is the single place that maps an operation to its endpoint, so the
 * description of an operation and its request can never drift apart.
 */
export const dnsRequestBuilders: Record<string, CoolifyRequestBuilder> = {
	createApplicationDnsRecord: createApplicationDnsRecordRequest,
	createServiceDnsRecord: createServiceDnsRecordRequest,
	getApplicationDns: getApplicationDnsRequest,
	getServiceDns: getServiceDnsRequest,
	listZones: listDnsZonesRequest,
	releaseApplicationDnsRecord: releaseApplicationDnsRecordRequest,
	releaseServiceDnsRecord: releaseServiceDnsRecordRequest,
	replaceApplicationDnsRecord: replaceApplicationDnsRecordRequest,
	replaceServiceDnsRecord: replaceServiceDnsRecordRequest,
};

export { createApplicationDnsRecordRequest } from './createApplicationDnsRecord';
export { createServiceDnsRecordRequest } from './createServiceDnsRecord';
export {
	buildCreateDnsRecordBody,
	buildReplaceDnsRecordBody,
	dnsCreateFieldSpecs,
	dnsFieldProperty,
	dnsReplaceFieldSpecs,
	readDeleteRecordFlag,
	readDnsHostname,
	DNS_FIELDS,
	type DnsFieldSpec,
	type DnsFieldType,
} from './dnsFields';
export { getApplicationDnsRequest } from './getApplicationDns';
export { getServiceDnsRequest } from './getServiceDns';
export { listDnsZonesRequest } from './listDnsZones';
export {
	requireDnsApplicationUuid,
	requireDnsRecordHostname,
	requireDnsServiceUuid,
} from './parameters';
export { releaseApplicationDnsRecordRequest } from './releaseApplicationDnsRecord';
export { releaseServiceDnsRecordRequest } from './releaseServiceDnsRecord';
export { replaceApplicationDnsRecordRequest } from './replaceApplicationDnsRecord';
export { replaceServiceDnsRecordRequest } from './replaceServiceDnsRecord';
