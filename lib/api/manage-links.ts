import api from '@lib/axios-middleware';
import routes from '@lib/constants';

export type TGetListsRes = {
	id: string;
	name: string;
	is_default: boolean;
}[];

export async function getListsAPI(payload?: Record<string, any>) {
	return api
		.get(routes.linkoutsLists, { params: payload })
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Fetch linkouts lists error::', error);
			throw error;
		});
}

export async function getListDetailsAPI(payload: { id: string }) {
	return api
		.get(routes.linkoutsList, { params: { list_uuid: payload.id } })
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Fetch linkouts list details error::', error);
			throw error;
		});
}

type TLink = {
	created_at: string;
	updated_at: string;
	clicks_count: number;
	ctr: number | null;
	id: string;
	in_view_count: number;
	link: string;
	posts_count: number;
	is_blocked: boolean;
	link_count?: number; // For blocked domains: number of links attached to the domain
};

export type TGetListLinksRes = {
	links: TLink[];
	total_count: number;
};

export async function getListLinksAPI(
	payload: {
		id?: string;
		isAllBlocked?: boolean;
		isBlockedDomains?: boolean;
		sortBy?: 'created_at' | 'updated_at' | 'posts_count' | string | null;
		sortDir?: 'asc' | 'desc' | string | null;
		limit: number;
		page: number;
		queryString?: string;
	},
	options?: { signal?: AbortSignal },
) {
	const queryParams = {
		limit: payload.limit,
		page_no: payload.page,
		...(payload.id && { list_uuid: payload.id }),
		...(typeof payload?.isAllBlocked !== 'undefined' && {
			is_all_blocked: payload.isAllBlocked,
		}), // To use for "Global Block List" card
		...(typeof payload?.isBlockedDomains !== 'undefined' && {
			is_domain_blocked: payload.isBlockedDomains,
		}), // To use for "Blocked Domains" tab
		...(payload.sortBy && { sort_by: payload.sortBy }),
		...(payload.sortDir && { sort_dir: payload.sortDir }),
		...(payload.queryString && { query_string: payload.queryString }),
	};

	return api
		.get(routes.linkoutsLinks, { params: queryParams, signal: options?.signal })
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Fetch linkouts list details error::', error);
			throw error;
		});
}

export async function createListAPI(payload: Record<string, any>) {
	return api
		.post(routes.linkoutsLists, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Create linkouts list error::', error);
			throw error;
		});
}

export async function editListAPI({
	list_uuid,
	...rest
}: {
	title: string;
	list_uuid: string;
	group_uuids?: string[];
}) {
	return api
		.patch(routes.linkoutsLists, { ...rest }, { params: { list_uuid } })
		.then((res) => {
			return res.data;
		})
		.catch((error) => {
			console.error('Edit linkouts list error::', error);
			throw error;
		});
}

export async function blockLinksAPI(payload: any) {
	return api
		.post(routes.blockLinks, payload)
		.then((res) => {
			return res.data;
		})
		.catch((error) => {
			console.error('Block links error::', error);
			throw error;
		});
}

export async function unblockLinksAPI(payload: { ids: string[] }) {
	return api
		.post(routes.unblockLinks, payload)
		.then((res) => {
			return res.data;
		})
		.catch((error) => {
			console.error('Unblock links error::', error);
			throw error;
		});
}

export async function unblockDomainAPI(payload: { domains: string[] }) {
	return api
		.post(routes.unblockDomains, payload)
		.then((res) => {
			return res.data;
		})
		.catch((error) => {
			console.error('Unblock domains error::', error);
			throw error;
		});
}

/**
 * Download a sample CSV template for links or domains.
 * @param type 'link' | 'domain' (default: 'link')
 */
export async function downloadSampleLinkOutCSV(type: 'link' | 'domain' = 'link') {
	const urls = {
		link: 'https://media.begenuin.com/backend_assets/BCC/links_upload_template.csv',
		domain: 'https://media.begenuin.com/backend_assets/BCC/domains_upload_template.csv',
	};
	const fileNames = {
		link: 'sample_links.csv',
		domain: 'sample_domains.csv',
	};
	const url = urls[type] || urls.link;
	const fileName = fileNames[type] || fileNames.link;

	try {
		const response = await fetch(url);
		const blob = await response.blob();
		const blobUrl = window.URL.createObjectURL(blob);

		const link = document.createElement('a');
		link.href = blobUrl;
		link.setAttribute('download', fileName); // Filename for the downloaded file
		document.body.appendChild(link);
		link.click();
		document.body.removeChild(link);
	} catch (error) {
		console.error('Error downloading CSV file:', error);
	}
}

export async function getLinksStatsAPI(linkUuids: string[]) {
	return api
		.get(routes.linksStats, {
			params: {
				link_uuid: linkUuids,
			},
			paramsSerializer: () => {
				return linkUuids.map((uuid) => `link_uuid=${uuid}`).join('&');
			},
		})
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Get links stats error::', error);
			throw error;
		});
}

export async function linkoutValidateAPI(payload: any) {
	return api
		.post(routes.linkoutValidate, payload)
		.then((res) => {
			return res.data;
		})
		.catch((error) => {
			console.error('LinkOut validation error::', error);
			throw error;
		});
}

export async function getLinkoutsLinkAPI(payload: { id: string }) {
	return api
		.get(routes.linkoutsLink, { params: { link_uuid: payload.id } })
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Fetch linkouts list details error::', error);
			throw error;
		});
}

export async function editLinkAPI(payload: any, id: string) {
	return api
		.patch(routes.linkoutsLinks, payload, { params: { link_uuid: id } })
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Edit linkouts link error::', error);
			throw error;
		});
}

export async function downloadBlockedDomainCSVAPI(domainName: string, domainUuid: string) {
	return api
		.get(`${routes.blockedDomainDownload}/${domainUuid}`)
		.then((res) => {
			// Create a Blob from the response data
			const blob = new Blob([res.data], { type: 'text/csv' });
			const link = document.createElement('a');
			link.href = window.URL.createObjectURL(blob);
			// Use domain name as filename
			link.download = `${domainName}.csv`;
			document.body.appendChild(link);
			link.click();

			// Clean up by removing the link element
			document.body.removeChild(link);
			return res.data;
		})
		.catch((error) => {
			console.error('Download blocked domain CSV error::', error);
			throw error;
		});
}
