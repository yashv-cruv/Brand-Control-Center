import {
	BrandSocials,
	SocialData,
	TQueryParamsFormValues,
	TransformedBrandData,
	TransformedSocialData,
} from '@common/partial/SocialImport/type';
import { initialQueryParamsValues } from './QueryParameter';

// Function to transform my brand data
export const transformMyBrandData = (data: BrandSocials): TransformedBrandData[] => {
	const children = data.social_data.map(
		(social: SocialData): TransformedSocialData => ({
			value: social.social_id,
			label: social.handle,
			checked: social?.disabled,
			platform: social.platform,
			editable: !social?.disabled,
			error: social?.error,
			brandName: data.user.username,
			brandHandle: data.user.nickname,
		}),
	);

	return [
		{
			kind: 'my brand',
			value: data.user.username,
			label: data.user.username,
			checked: false,
			handle: data.user.nickname,
			logo: data.user.dp,
			brandId: data.brand.brand_id,
			children,
		},
	];
};

// Function to transform consumer brand socials data
export const transformConsumerBrandSocials = (data: BrandSocials[]): TransformedBrandData[] => {
	return data.map(
		(brandSocial: BrandSocials): TransformedBrandData => ({
			value: brandSocial.user.username,
			label: brandSocial.user.username,
			checked: false,
			handle: brandSocial.user.nickname,
			logo: brandSocial.user.dp,
			kind: 'consumer brand',
			brandId: brandSocial.brand.brand_id,
			children: brandSocial.social_data.map(
				(social: SocialData): TransformedSocialData => ({
					value: social.social_id,
					label: social.handle,
					checked: social.disabled,
					platform: social.platform,
					editable: !social?.disabled,
					error: social.error,
					brandName: brandSocial.user.username,
					brandHandle: brandSocial.user.nickname,
				}),
			),
		}),
	);
};

// Function to Filter social ids which is social items checked
export const getCheckedValues = (brands: any[]) => {
	return brands?.flatMap((brand: any) =>
		brand?.children
			?.filter((child: any) => child?.checked && child?.editable)
			.map((child: any) => child?.value),
	);
};

// Function to Filter checked brands
export const getCheckedBrands = (brands: any[]) => {
	return brands.flatMap((brand: any) =>
		brand.children.filter((child: any) => child.checked && child.editable),
	);
};

export const transformCheckedBrands = (checkedBrands: any[]) => {
	return checkedBrands.map((brand) => ({
		social_media_handle: brand.platform,
		brand_name: brand.brandName,
		brand_handle: brand.brandHandle,
	}));
};

export const getCheckedItems = (brands: any[]) => {
	return brands.flatMap((brand: any) =>
		brand.children.filter((child: any) => child.checked && child.editable),
	);
};

/**
 * Format API query parameter data into the structure expected by the Formik form.
 *
 * API response can contain either `page` or `offset` as the pagination key.
 * This function normalizes that data so Formik always receives a `page` object
 * with an additional `key` field that determines whether pagination uses
 * `page` or `offset`.
 */
export const formatInitialValues = (data: any): TQueryParamsFormValues => {
	if (!data?.query_params) return initialQueryParamsValues;

	const queryParams = data.query_params;

	const key = queryParams.offset ? 'offset' : 'page';

	return {
		is_query_available: data.is_query_available ?? false,
		query_params: {
			page: {
				key,
				value: queryParams[key]?.value || '',
				max_value: queryParams[key]?.max_value || 0,
			},
			size: {
				value: queryParams.size?.value || '',
				max_value: queryParams.size?.max_value || 0,
			},
		},
	};
};
