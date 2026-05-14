import { useEffect, useState } from 'react';
import { FormikProps, useFormik } from 'formik';
import * as Yup from 'yup';
import Button from '@components/bootstrap/Button';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import Spinner from '@components/bootstrap/Spinner';
import { walletRechargeAPI } from '@lib/api/wallet';

const AddFundsForm = ({ goBack }: { goBack: () => void }) => {
	const [isFundAdding, setIsFundAdding] = useState(false);
	const validationSchema = Yup.object({
		amount: Yup.string()
			.required('Required')
			.test(
				'is-greater-than-10',
				'Value cannot be less than $10',
				(val: string) => Number(val) >= 10,
			),
	});

	const formik: FormikProps<{ amount: string }> = useFormik({
		initialValues: {
			amount: '',
		},
		validationSchema,
		validateOnChange: true,
		validateOnBlur: true,
		onSubmit: (values: any) => {
			setIsFundAdding(true);
			walletRechargeAPI({ amount: Number(values.amount) })
				.then((data) => {
					if (data.code === 200) {
						window.location.href = data.data.redirect_url;
					}
				})
				.finally(() => setIsFundAdding(false));
		},
	});

	useEffect(() => {
		formik.handleReset();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	return (
		<div className='row h-100'>
			<div className='col-12 h-100 d-flex flex-column justify-content-between align-items-start'>
				<FormGroup className='col-12' label='Enter amount' isRequired>
					<InputGroup id='amount'>
						<InputGroupText>$</InputGroupText>
						<Input
							id='amount'
							onChange={formik.handleChange}
							onBlur={formik.handleBlur}
							value={formik.values.amount}
							isValid={formik.isValid}
							isTouched={formik.touched.amount}
							invalidFeedback={formik.errors.amount}
							validFeedback='Looks good!'
							component='NumberFormat'
							// @ts-ignore
							allowNegative={false}
							decimalScale={2}
							thousandSeparator={false}
							maxLength={9}
							autoFocus
							disabled={isFundAdding}
						/>
					</InputGroup>
				</FormGroup>

				<div className='d-flex gap-2'>
					<Button
						color='primary'
						onClick={formik.handleSubmit}
						isDisable={!formik.dirty || !formik.isValid || isFundAdding}>
						{isFundAdding && <Spinner isSmall inButton color='light' />}
						Add funds
					</Button>
					<Button color='primary' isLink onClick={goBack} isDisable={isFundAdding}>
						Cancel
					</Button>
				</div>
			</div>
		</div>
	);
};

export default AddFundsForm;
