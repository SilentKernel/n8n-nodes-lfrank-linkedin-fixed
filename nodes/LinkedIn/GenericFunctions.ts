import type {
	IDataObject,
	IExecuteFunctions,
	IHookFunctions,
	ILoadOptionsFunctions,
	JsonObject,
	IHttpRequestOptions,
	IHttpRequestMethods,
} from 'n8n-workflow';
import { NodeApiError } from 'n8n-workflow';

interface IFullResponse {
	statusCode: number;
	headers: IDataObject;
	body: IDataObject;
}

function resolveHeaderData(fullResponse: IFullResponse): IDataObject {
	if (fullResponse.statusCode === 201) {
		return { urn: fullResponse.headers['x-restli-id'] };
	} else {
		return fullResponse.body;
	}
}

export async function linkedInApiRequest(
	this: IHookFunctions | IExecuteFunctions | ILoadOptionsFunctions,
	method: IHttpRequestMethods,
	endpoint: string,
	body: IDataObject | Buffer = {},
	binary = false,
	headers: IDataObject = {},
): Promise<IDataObject> {
	const authenticationMethod = this.getNodeParameter('authentication', 0) as string;
	const credentialType =
		authenticationMethod === 'standard'
			? 'linkedInOAuth2Api'
			: 'linkedInCommunityManagementOAuth2Api';

	const baseUrl = 'https://api.linkedin.com';

	const options: IHttpRequestOptions = {
		headers: {
			Accept: 'application/json',
			'X-Restli-Protocol-Version': '2.0.0',
			'LinkedIn-Version': '202604',
		},
		method,
		body,
		url: binary ? endpoint : `${baseUrl}${endpoint.includes('v2') ? '' : '/rest'}${endpoint}`,
		json: true,
		returnFullResponse: true,
	};

	// If uploading binary data
	if (binary) {
		options.json = false;
		Object.assign(options.headers as IDataObject, headers);
	}

	if (!Buffer.isBuffer(body) && Object.keys(body).length === 0) {
		delete options.body;
	}

	try {
		const response = await this.helpers.httpRequestWithAuthentication.call(
			this,
			credentialType,
			options,
		);
		return resolveHeaderData(response as IFullResponse);
	} catch (error) {
		throw new NodeApiError(this.getNode(), error as JsonObject);
	}
}
