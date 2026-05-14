import * as Yup from 'yup';

export const formValidationSchema = Yup.object().shape({
	name: Yup.string()
		.required('Required')
		.test('not-only-spaces', 'Invalid name', (value: string) => value?.trim() !== ''),
	clientId: Yup.string()
		.required('Required')
		.test('not-only-spaces', 'Invalid client ID', (value: string) => value?.trim() !== ''),
	clientSecret: Yup.string()
		.required('Required')
		.test('not-only-spaces', 'Invalid client secret', (value: string) => value?.trim() !== ''),
	thirdPartyId: Yup.string()
		.notRequired()
		.test('not-only-spaces', 'Invalid third party ID', (value: any) => value?.trim() !== ''),
	oidcDiscoveryEndpoint: Yup.string().when('isOidcDiscoveryEndpoint', {
		is: (val: string) => val === 'true',
		then: (schema) => schema.required('Required').url('Invalid OIDC Discovery Endpoint'),
		otherwise: (schema) => schema.notRequired(),
	}),
	authorisedEndpointBodyParams: Yup.array().when('isOidcDiscoveryEndpoint', {
		is: (val: string) => val === 'true',
		then: (schema) =>
			schema.of(
				Yup.string()
					.matches(
						/^[a-zA-Z0-9-_]+$/,
						'Only letters, numbers, hyphens (-), and underscores (_) are allowed, no spaces.',
					)
					.nullable()
					.notRequired(),
			),
		otherwise: (schema) => schema.notRequired(),
	}),

	// OIDC DISCOVERY ENDPOINT = FALSE
	scopes: Yup.array().when('isOidcDiscoveryEndpoint', {
		is: (val: string) => val === 'false',
		then: (schema) =>
			schema.of(
				Yup.string()
					.matches(
						/^[a-zA-Z0-9-_]+$/,
						'Only letters, numbers, hyphens (-), and underscores (_) are allowed, no spaces.',
					)
					.nullable()
					.notRequired(),
			),
		otherwise: (schema) => schema.notRequired(),
	}),
	authEndpoint: Yup.string().when('isOidcDiscoveryEndpoint', {
		is: (val: string) => val === 'false',
		then: (schema) => schema.required('Required').url('Invalid Authorization Endpoint'),
		otherwise: (schema) => schema.notRequired(),
	}),
	authEndpointQueryParams: Yup.array().when('isOidcDiscoveryEndpoint', {
		is: (val: string) => val === 'false',
		then: (schema) =>
			schema.of(
				Yup.string()
					.matches(
						/^[a-zA-Z0-9-_]+$/,
						'Only letters, numbers, hyphens (-), and underscores (_) are allowed, no spaces.',
					)
					.nullable()
					.notRequired(),
			),
		otherwise: (schema) => schema.notRequired(),
	}),
	tokenEndpoint: Yup.string().when('isOidcDiscoveryEndpoint', {
		is: (val: string) => val === 'false',
		then: (schema) => schema.required('Required').url('Invalid Token Endpoint'),
		otherwise: (schema) => schema.notRequired(),
	}),
	tokenEndpointBodyParams: Yup.array().when('isOidcDiscoveryEndpoint', {
		is: (val: string) => val === 'false',
		then: (schema) =>
			schema.of(
				Yup.string()
					.matches(
						/^[a-zA-Z0-9-_]+$/,
						'Only letters, numbers, hyphens (-), and underscores (_) are allowed, no spaces.',
					)
					.nullable()
					.notRequired(),
			),
		otherwise: (schema) => schema.notRequired(),
	}),
	userInfoEndpoint: Yup.string().when('isOidcDiscoveryEndpoint', {
		is: (val: string) => val === 'false',
		then: (schema) => schema.required('Required').url('Invalid User Info Endpoint'),
		otherwise: (schema) => schema.notRequired(),
	}),
	userInfoMap: Yup.array().of(
		Yup.object().shape({
			key: Yup.string().required('Key is required'),
			value: Yup.string()
				.required('Required')
				.test('not-only-spaces', 'Invalid value', (value: string) => value?.trim() !== ''),
		}),
	),
});
