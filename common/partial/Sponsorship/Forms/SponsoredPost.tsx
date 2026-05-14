import SectionTitle from './SectionTitle';
import { TFormik } from './types';
import { PlacementAndEnvironmentField } from './PlacementAndEnvironmentField';

interface IProps {
	formik: TFormik;
	sponsorshipId: string;
	saveAsDraftToForm: () => void;
	canCreateOrEdit: boolean;
}

const SponsoredPost = ({ formik, sponsorshipId, saveAsDraftToForm, canCreateOrEdit }: IProps) => {
	return (
		<div className='row g-3'>
			<div className='col-12'>
				<SectionTitle title='SPONSORED POST' />
			</div>

			<PlacementAndEnvironmentField
				formik={formik}
				sponsorshipId={sponsorshipId}
				saveAsDraftToForm={saveAsDraftToForm}
				canCreateOrEdit={canCreateOrEdit}
			/>
		</div>
	);
};

export { SponsoredPost };
