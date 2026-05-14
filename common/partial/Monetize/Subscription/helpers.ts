export const PAYOUT_OPTIONS = [
	{ label: 'Genuin Payout', value: 'genuin_payout' },
	{ label: 'Brand Payment Gateway', value: 'brand_payment_gateway' },
];

export const BILLING_CYCLE_OPTIONS = [
	{ value: 'monthly', label: 'Monthly' },
	{ value: 'yearly', label: 'Yearly' },
];

export const DEFAULT_ACTIVE_STEP = 1;
export const STEPPER_STEPS = [
	{ id: 1, completed: false, label: 'Plan Details' },
	{ id: 2, completed: false, label: 'Paid Access' },
	{ id: 3, completed: false, label: 'Payment Type' },
];

export const SELECTION_STATE_INITIAL = {
	selectedParents: [],
	selectedChildren: [],
	childrenByParent: {},
};

// DEFAULT FORM DATA
export const DEFAULT_FORM_DATA = {
	1: {
		name: '',
		pricingModel: 'pay_as_you_go',
		groups: '',
	},
	2: {
		isUploadVideoAndPost: false,
		isSocialImport: false,
		isAIGenerate: false,

		// if pricingModel === 'pay_as_you_go'
		postPrice: 5,
		socialPrice: 20,
		aiPrice: 20,
		aiQuota: 10,

		// if pricingModel === 'recurring_payment'
		price: 20,
		billingCycle: null,

		postFrequency: false,
		postFrequencyLimit: 10,
		socialFrequency: false,
		socialFrequencyLimit: 10,
		aiFrequency: false,
		aiFrequencyLimit: 10,
	},
	3: {
		paymentType: null,
		creditPoints: 20,
	},
};

// handleBoundedNumberChange
export const handleOnChange = (
	e: React.ChangeEvent<HTMLInputElement>,
	formik: any,
	min: number = 1,
	max: number = 5,
) => {
	let value = parseFloat(e.target.value);

	formik.setFieldTouched(e.target.name, true);

	// Check if the input is not a valid number (NaN)
	if (Number.isNaN(value)) {
		// If not a valid number, clear the field
		formik.handleChange(e);
		return;
	}

	// Apply custom bounds for the value:
	// - Ensure the value is at least 1 (using Math.max)
	// - Ensure the value doesn't exceed 5 (using Math.min)
	value = Math.min(Math.max(value, min), max);

	// Set the value using handleChange after applying the custom logic
	formik.setFieldValue(e.target.name, value);
};
