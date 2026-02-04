import React from 'react';
import { render } from '@testing-library/react';
import { Button } from './button';
import '@testing-library/jest-dom';

describe('Button', () => {
	it('renders children correctly', () => {
		const { getByText } = render(<Button>Click me</Button>);
		expect(getByText('Click me')).toBeInTheDocument();
	});

	it('calls onClick when clicked', () => {
		const onClick = jest.fn();
		const { getByText } = render(<Button onClick={onClick}>Click me</Button>);
		getByText('Click me').click();
		expect(onClick).toHaveBeenCalledTimes(1);
	});

	it('is disabled when disabled prop is true', () => {
		const { getByRole } = render(<Button disabled>Click me</Button>);
		expect(getByRole('button')).toBeDisabled();
	});

	it('renders with testId', () => {
		const { getByTestId } = render(<Button testId="my-button">Click me</Button>);
		expect(getByTestId('my-button')).toBeInTheDocument();
	});
});
