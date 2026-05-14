import { FormikProps } from 'formik';

export type Subscription = {
	id: string;
	name: string;
	status: 'active' | 'deactive';
	earnings: string;
	is_active?: boolean;
	no_of_subscribers: number;
	access: string;
	color?: string;
	is_free?: boolean;
	price?: number;
	cycle?: string;
	pricing_model: 'pay_as_you_go' | 'recurring_payment';
};

export type Subscriber = {
	id: string;
	name: string;
	avatar: string;
	handle: string;
	status: 'active' | 'inactive';
	earnings: number;
	joinedDate: string;
	plan: {
		price: number;
		cycle: string; // e.g., 'month', 'year', 'week'
		name: string;
		status: 'active' | 'inactive';
	}[]; // Assuming plan is an array of objects
	dp: string; // Assuming dp is the display picture URL
};

export type TSubscriptionCardProps = {
	subscription: Subscription;
	selectedId?: string;
	onClick?: (id: string) => void;
	selectedPlan: string;
	setSelectedPlan: (id: string) => void;
	onViewDetails?: () => void;
	onResponse: () => void;
};

export type TPlanFormValues = {
	// STEP: 1
	pricingModel: string;
	name: string;
	groups: string;

	// STEP: 2
	isUploadVideoAndPost: boolean;
	isSocialImport: boolean;
	isAIGenerate: boolean;

	// if pricingModel === 'pay_as_you_go'
	postPrice: string;
	socialPrice: string;
	aiPrice: string;
	aiQuota: string;

	// if pricingModel === 'recurring_payment'
	price: string;
	billingCycle: string;

	postFrequency: boolean;
	postFrequencyLimit: string;
	socialFrequency: boolean;
	socialFrequencyLimit: string;
	aiFrequency: boolean;
	aiFrequencyLimit: string;

	// STEP: 3
	paymentType: string;
	creditPoints: string;
};

export type FormikFormProps = FormikProps<TPlanFormValues>;

export type AccordionGroup = {
	label: string;
	checked: boolean;
	disabled: boolean;
	visible: boolean;
	collapsed: boolean;
	options: AccordionOption[];
};

export type AccordionOption = {
	value: string;
	label: string;
	checked: boolean;
	disabled: boolean;
	visible: boolean;
};

export type AccessType = {
	post_creation: boolean;
	import_videos: boolean;
	generate_ai_videos: boolean;
};
