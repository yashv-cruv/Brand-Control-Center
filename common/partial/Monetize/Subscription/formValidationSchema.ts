import * as Yup from 'yup';

const amountSchema = (requiredMessage: string) =>
	Yup.string()
		.required(requiredMessage)
		.test('is-valid-range', 'Value must be between 1 and 100', (value) => {
			if (!value) return false;
			const num = Number(value);
			return num >= 1 && num <= 100;
		});

const amountSchema3k = (requiredMessage: string) =>
	Yup.string()
		.required(requiredMessage)
		.test('is-valid-range', 'Value must be between 1 and 3000', (value) => {
			if (!value) return false;
			const num = Number(value);
			return num >= 1 && num <= 3000;
		});

const step1 = Yup.object({
	name: Yup.string()
		.required('Please enter plan name')
		.min(3, 'Plan name must have a minimum of 3 characters')
		.max(24, 'Plan name must be between 3 to 24 characters')
		.test('not-only-spaces', 'Invalid plan name', (value: string) => value?.trim() !== ''),
	pricingModel: Yup.string().required(),
	groups: Yup.string().required(),
});

const step2 = Yup.object({
	pricingModel: Yup.string(),
	isUploadVideoAndPost: Yup.boolean(),
	isSocialImport: Yup.boolean(),
	isAIGenerate: Yup.boolean(),

	postPrice: Yup.string().when(['pricingModel', 'isUploadVideoAndPost'], {
		is: (pricingModel: string, isUploadVideoAndPost: boolean) =>
			pricingModel === 'pay_as_you_go' && isUploadVideoAndPost,
		then: () => amountSchema('Enter Amount'),
		otherwise: (schema) => schema.notRequired(),
	}),

	socialPrice: Yup.string().when(['pricingModel', 'isSocialImport'], {
		is: (pricingModel: string, isSocialImport: boolean) =>
			pricingModel === 'pay_as_you_go' && isSocialImport,
		then: () => amountSchema('Enter Amount'),
		otherwise: (schema) => schema.notRequired(),
	}),

	aiQuota: Yup.string().when(['pricingModel', 'isAIGenerate'], {
		is: (pricingModel: string, isAIGenerate: boolean) =>
			pricingModel === 'pay_as_you_go' && isAIGenerate,
		then: () => amountSchema3k('Enter Quota'),
		otherwise: (schema) => schema.notRequired(),
	}),

	aiPrice: Yup.string().when(['pricingModel', 'isAIGenerate'], {
		is: (pricingModel: string, isAIGenerate: boolean) =>
			pricingModel === 'pay_as_you_go' && isAIGenerate,
		then: () => amountSchema('Enter Amount'),
		otherwise: (schema) => schema.notRequired(),
	}),

	price: Yup.string().when(['pricingModel'], {
		is: (pricingModel: string) => pricingModel === 'recurring_payment',
		then: () => amountSchema('Enter Amount'),
		otherwise: (schema) => schema.notRequired(),
	}),

	billingCycle: Yup.string().when(['pricingModel'], {
		is: (pricingModel: string) => pricingModel === 'recurring_payment',
		then: (schema) => schema.required('Select billing period'),
		otherwise: (schema) => schema.notRequired(),
	}),

	postFrequencyLimit: Yup.string().when(['pricingModel', 'postFrequency'], {
		is: (pricingModel: string, postFrequency: boolean) =>
			pricingModel === 'recurring_payment' && postFrequency,
		then: () => amountSchema('Enter Limit'),
		otherwise: (schema) => schema.notRequired(),
	}),

	socialFrequencyLimit: Yup.string().when(['pricingModel', 'socialFrequency'], {
		is: (pricingModel: string, socialFrequency: boolean) =>
			pricingModel === 'recurring_payment' && socialFrequency,
		then: () => amountSchema('Enter Limit'),
		otherwise: (schema) => schema.notRequired(),
	}),

	aiFrequencyLimit: Yup.string().when(['pricingModel', 'aiFrequency'], {
		is: (pricingModel: string, aiFrequency: boolean) =>
			pricingModel === 'recurring_payment' && aiFrequency,
		then: () => amountSchema3k('Enter Limit'),
		otherwise: (schema) => schema.notRequired(),
	}),
}).test('at-least-one-checkbox', function (values) {
	if (!values) return true;
	if (!values.isUploadVideoAndPost && !values.isSocialImport && !values.isAIGenerate) {
		return this.createError({
			path: 'checkboxGroup',
			message: 'Select at least one access option',
		});
	}
	return true;
});

const step3 = Yup.object({
	paymentType: Yup.string().required('Please select payment'),
	creditPoints: Yup.string().when('paymentType', {
		is: 'brand_payment_gateway',
		then: (schema) => schema.required('Enter Amount'),
		otherwise: (schema) => schema.notRequired(),
	}),
});

const validationSchemas = {
	1: step1,
	2: step2,
	3: step3,
};

export default validationSchemas;
