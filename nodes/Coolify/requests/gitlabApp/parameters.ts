import { NodeOperationError, type IExecuteFunctions } from 'n8n-workflow';
import { encodePathSegment } from '../../shared/pathSegment';

/** Read and encode the numeric GitLab App identifier required by its endpoints. */
export function requireGitlabAppId(ctx: IExecuteFunctions, itemIndex: number): string {
	const value = ctx.getNodeParameter('gitlabAppId', itemIndex, 0) as unknown;
	const id = typeof value === 'number' ? value : Number(value);
	if (!Number.isSafeInteger(id) || id < 1) {
		throw new NodeOperationError(ctx.getNode(), 'GitLab App ID must be a positive integer', {
			itemIndex,
		});
	}
	return encodePathSegment(String(id));
}
