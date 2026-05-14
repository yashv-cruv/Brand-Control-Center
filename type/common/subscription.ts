export type Subscription = {
	id: string;
	name: string;
	status: 'active' | 'deactive';
	earnings: string;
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
		cycle: string; // e.g., 'monthly', 'yearly', 'weekly'
		name: string;
		status: 'active' | 'inactive';
		color: string;
		pricing_model: 'pay_as_you_go' | 'recurring_payment';
	}[]; // Assuming plan is an array of objects
	dp: string; // Assuming dp is the display picture URL
};

// API Response types
export type SubscriberAPIResponse = {
	nickname: string;
	user_uuid: string;
	name: string;
	profile_image: string;
	profile_images: string | null;
	profile_imagem: string | null;
	profile_imagel: string | null;
	is_avatar: boolean;
	is_brand_system_user: boolean;
	system_user_brand_id: string | null;
	plans: {
		plan_uid: string;
		plan_id: number;
		plan_name: string;
		plan_price: number;
		plan_cycle: string;
		status: string;
		earnings: number;
		last_paid_date: string;
		pricing_model: 'pay_as_you_go' | 'recurring_payment';
		plan_color: string;
	}[];
};

export type PlanSubscribersAPIResponse = {
	code: number;
	message: string;
	data: {
		no_of_data: number;
		subscribers: SubscriberAPIResponse[];
	};
};

// Plan API types
export type PlanAPIResponse = {
	uid: string;
	brand_seq_id: number;
	name: string;
	color: string;
	pricing_model: 'pay_as_you_go' | 'recurring_payment';
	price: number | null;
	credit_points: number;
	billing_cycle: string | null;
	is_public: boolean;
	is_active: boolean;
	payment_type: string;
	updated_at: string;
	earnings: number;
	subscribers: number;
	plan_access: string[];
};

export type PlanListAPIResponse = {
	code: number;
	message: string;
	data: PlanAPIResponse[];
};

// Access mapping type
export type PlanAccessType = 'generate_ai_videos' | 'import_videos' | 'post_creation';

export type PlanAccessDisplayMap = Record<PlanAccessType, string>;
