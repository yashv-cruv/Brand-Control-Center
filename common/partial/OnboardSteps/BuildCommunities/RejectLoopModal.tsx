import React, { FC } from 'react';
import PropTypes from 'prop-types';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import Modal, {
	ModalBody,
	ModalFooter,
	ModalHeader,
	ModalTitle,
} from '@components/bootstrap/Modal';
import Button from '@components/bootstrap/Button';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Textarea from '@components/bootstrap/forms/Textarea';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import { useBuildCommunitiesStore } from './store';

interface IRejectLoopModal {
	communityName?: string;
	loopName?: string;
	loopId: string;
	isOpen: boolean;
	kind?: 'ENGAGE_ENGINE' | 'DATA_LOGS';
	communityId: string;
	setIsOpen(val: boolean): void;
	onSubmit?: (reason: string) => void;
}

const RejectLoopModal: FC<IRejectLoopModal> = ({
	communityName,
	loopName,
	isOpen,
	setIsOpen,
	loopId,
	communityId,
	kind,
	onSubmit,
}) => {
	const { track } = useRudderEvents();
	const { selectedVideos, reviewVideos } = useBuildCommunitiesStore((state) => ({
		selectedVideos: state.selectedVideos && state.selectedVideos[loopId],
		reviewVideos: state.reviewVideos,
	}));

	const validationSchema = Yup.object({
		reason: Yup.string()
			.required('Required')
			.max(160, 'Reason is too long')
			.test('not-only-spaces', 'Invalid reason', (value: any) => value?.trim() !== ''),
	});

	const formik = useFormik({
		initialValues: {
			reason: '',
		},
		validateOnBlur: true,
		validateOnChange: true,
		validationSchema,
		onSubmit: (values) => {
			setIsOpen(false);
			if (onSubmit) {
				onSubmit(values.reason);
			} else {
				reviewVideos(
					communityId,
					{
						loopId,
						rejectReason: values.reason,
						status: 'reject',
						videos: Array.from(selectedVideos),
					},
					kind,
				);
			}
			track('PostRejected', {
				approved_post_count: selectedVideos.size,
				post_community: communityName,
				post_loop: loopName,
			});

			formik.resetForm();
		},
	});

	return (
		<Modal
			setIsOpen={setIsOpen}
			isOpen={isOpen}
			isCentered
			titleId='reject-loop-modal'
			isAnimation={false}>
			<ModalHeader className='align-items-baseline' setIsOpen={setIsOpen}>
				<ModalTitle id='reject-loop-modal' className='fw-semibold fs-4'>
					Reject
				</ModalTitle>
			</ModalHeader>
			<ModalBody>
				<div className='row'>
					<div className='col-12'>
						<p className='text-black fw-medium'>
							Are you sure you want to reject this video? This cannot be undone.
						</p>
					</div>
					<div className='col-12'>
						<FormGroup
							id='reason'
							label='Reason for rejection'
							className='small textgray-800'
							currentCharLength={formik.values.reason.length}
							charLength={160}
							isRequired>
							<Textarea
								onChange={formik.handleChange}
								onBlur={formik.handleBlur}
								value={formik.values.reason}
								isValid={formik.isValid}
								isTouched={formik.touched.reason}
								invalidFeedback={formik.errors.reason}
								validFeedback='Looks good!'
								placeholder='Enter reason'
							/>
						</FormGroup>
					</div>
				</div>
			</ModalBody>
			<ModalFooter>
				<Button isLink color='primary' onClick={() => setIsOpen(false)}>
					Cancel
				</Button>
				<Button
					color='primary'
					rounded={1}
					type='submit'
					onClick={formik.handleSubmit}
					isDisable={!formik.isValid || !formik.dirty}>
					Reject
				</Button>
			</ModalFooter>
		</Modal>
	);
};

RejectLoopModal.propTypes = {
	isOpen: PropTypes.bool.isRequired,
	setIsOpen: PropTypes.func.isRequired,
};

export default RejectLoopModal;
