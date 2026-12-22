import { NodeOperationError, type IExecuteFunctions } from 'n8n-workflow';
import { encodePathSegment } from '../../shared/pathSegment';

/** Read and encode the numeric GitHub App identifier required by its endpoints. */
export function requireGithubAppId(ctx: IExecuteFunctions, itemIndex: number): string {
	const value = ctx.getNodeParameter('githubAppId', itemIndex, 0) as unknown;
	const id = typeof value === 'number' ? value : Number(value);
	if (!Number.isSafeInteger(id) || id < 1) {
		throw new NodeOperationError(ctx.getNode(), 'GitHub App ID must be a positive integer', {
			itemIndex,
		});
	}
	return encodePathSegment(String(id));
}

/** Read a valid owner or repository path segment accepted by the v4.7.13 controller. */
export function requireGithubRepositorySegment(
	ctx: IExecuteFunctions,
	itemIndex: number,
	name: 'owner' | 'repo',
): string {
	const value = ctx.getNodeParameter(name, itemIndex, '') as unknown;
	const segment = typeof value === 'string' ? value.trim() : '';
	if (!/^[A-Za-z0-9_.-]+$/.test(segment) || segment === '.' || segment === '..') {
		throw new NodeOperationError(
			ctx.getNode(),
			`Repository ${name} is required and must be valid`,
			{
				itemIndex,
			},
		);
	}
	return encodePathSegment(segment);
}
