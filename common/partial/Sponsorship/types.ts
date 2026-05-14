export type TSponsorship = {
	status: 'live' | 'pending' | 'expired';
	views: number;
	users: number;
	revenue: number;
	title: string;
	sponsorship_type: string;
	brand: { handle: string };
	cpm: number;
	budget: number;
	start_date: string;
	end_date: string;
};
