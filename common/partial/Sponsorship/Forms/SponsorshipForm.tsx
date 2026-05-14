import React, { ReactNode } from 'react';
import Card, { CardBody, CardFooter, CardFooterRight } from '@components/bootstrap/Card';
import { Payments } from './Payments';
import { Sponsor } from './Sponsor';
import { Earnings } from './Earnings';
import { ImpressionTracking } from './ImpressionTracking';
import { SponsoredTakeover } from './SponsoredTakeover';
import { SponsoredPost } from './SponsoredPost';
import { TFormik } from './types';

interface ISponsorshipForm {
	formik: TFormik;
	type: string;
	children: ReactNode;
	selectedPostsCount: number;
	canCreateOrEdit: boolean;
	isLive: boolean;
	saveAsDraftToForm: () => void;
}

const Divider = () => <hr className='border-gray-600' />;

const SponsorshipForm: React.FC<ISponsorshipForm> = ({
	formik,
	type,
	children,
	selectedPostsCount,
	isLive,
	canCreateOrEdit,
	saveAsDraftToForm,
}) => {
	return (
		<Card stretch className='rounded-1'>
			<CardBody isScrollable>
				<div className='row'>
					<div className='col-12'>
						<Sponsor formik={formik} isReadOnly={!canCreateOrEdit || isLive} />
					</div>

					<div className='col-12'>
						<Divider />
					</div>

					{type === 'sponsored_post' && (
						<div className='col-12'>
							<SponsoredPost
								formik={formik}
								sponsorshipId='new'
								saveAsDraftToForm={saveAsDraftToForm}
								canCreateOrEdit={canCreateOrEdit}
							/>
						</div>
					)}

					{type === 'sponsored_takeover' && (
						<div className='col-12'>
							<SponsoredTakeover
								formik={formik}
								sponsorshipId='new'
								selectedPostsCount={selectedPostsCount}
								saveAsDraftToForm={saveAsDraftToForm}
								canCreateOrEdit={canCreateOrEdit}
							/>
						</div>
					)}

					<div className='col-12'>
						<Divider />
					</div>

					<div className='col-12'>
						<ImpressionTracking
							formik={formik}
							isReadOnly={!canCreateOrEdit || isLive}
						/>
					</div>

					<div className='col-12'>
						<Divider />
					</div>

					<div className='col-12'>
						<Earnings
							formik={formik}
							isLive={isLive}
							canCreateOrEdit={canCreateOrEdit}
						/>
					</div>

					<div className='col-12'>
						<Divider />
					</div>

					<div className='col-12'>
						<Payments formik={formik} isReadOnly={!canCreateOrEdit || isLive} />
					</div>
				</div>
			</CardBody>
			<CardFooter className='border-top py-2'>
				<CardFooterRight>{children}</CardFooterRight>
			</CardFooter>
		</Card>
	);
};

export { SponsorshipForm };
