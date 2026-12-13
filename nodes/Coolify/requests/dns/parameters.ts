import { type IExecuteFunctions, NodeOperationError } from 'n8n-workflow';

import { encodePathSegment } from '../../shared/pathSegment';
import { locatorValue } from '../../shared/locatorValue';
import { readDnsHostname } from './dnsFields';

/**
 * Read the UUID of the application a DNS operation works on.
 *
 * Every application DNS endpoint addresses the application through its
 * UUID, so the parameter is required and is validated before a request is
 * built.
 *
 * @param ctx The execution context of the node.
 * @param itemIndex Index of the input item the request belongs to.
 * @param purpose What the operation does, used in the error message.
 * @returns The UUID of the application, encoded for the path of the endpoint.
 */
export function requireDnsApplicationUuid(
	ctx: IExecuteFunctions,
	itemIndex: number,
	purpose: string,
): string {
	const uuid = locatorValue(ctx.getNodeParameter('applicationUuid', itemIndex, '')).trim();

	if (!uuid) {
		throw new NodeOperationError(ctx.getNode(), `Application UUID is required to ${purpose}`, {
			itemIndex,
		});
	}

	return encodePathSegment(uuid);
}

/**
 * Read the UUID of the service a DNS operation works on.
 *
 * Every service DNS endpoint addresses the service through its UUID, so
 * the parameter is required and is validated before a request is built.
 *
 * @param ctx The execution context of the node.
 * @param itemIndex Index of the input item the request belongs to.
 * @param purpose What the operation does, used in the error message.
 * @returns The UUID of the service, encoded for the path of the endpoint.
 */
export function requireDnsServiceUuid(
	ctx: IExecuteFunctions,
	itemIndex: number,
	purpose: string,
): string {
	const uuid = locatorValue(ctx.getNodeParameter('serviceUuid', itemIndex, '')).trim();

	if (!uuid) {
		throw new NodeOperationError(ctx.getNode(), `Service UUID is required to ${purpose}`, {
			itemIndex,
		});
	}

	return encodePathSegment(uuid);
}

/**
 * Read the hostname of the DNS record a release operation works on.
 *
 * The release endpoints address the record through its hostname in the
 * path, so the parameter is required, is validated like the hostname of a
 * request body, and is encoded as one path segment.
 *
 * @param ctx The execution context of the node.
 * @param itemIndex Index of the input item the request belongs to.
 * @param purpose What the operation does, used in the error message.
 * @returns The hostname, encoded for the path of the endpoint.
 */
export function requireDnsRecordHostname(
	ctx: IExecuteFunctions,
	itemIndex: number,
	purpose: string,
): string {
	return encodePathSegment(readDnsHostname(ctx, itemIndex, purpose));
}
