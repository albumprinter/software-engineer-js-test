import React from 'react';
import { render } from '@testing-library/react';
import { Notification } from './notification';
import '@testing-library/jest-dom';

describe('Notification', () => {
	it('renders message correctly', () => {
		const message = 'Test error message';
		const { getByTestId } = render(<Notification message={message} onClose={() => {}} />);
		expect(getByTestId('notification-message')).toHaveTextContent(message);
	});

	it('calls onClose when close button is clicked', () => {
		const onClose = jest.fn();
		const { getByTestId } = render(<Notification message="message" onClose={onClose} />);
		getByTestId('notification-close').click();
		expect(onClose).toHaveBeenCalledTimes(1);
	});
});
