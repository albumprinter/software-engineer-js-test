import React from 'react';
import './notification.scss';

interface NotificationProps {
	message: string;
	onClose: () => void;
}

export const Notification: React.FC<NotificationProps> = React.memo(({ message, onClose }) => (
	<div className="photo-editor__notification" role="alert" aria-live="polite" data-testid="notification">
		<span className="photo-editor__notification-text" data-testid="notification-message">{message}</span>
		<button
			type="button"
			className="photo-editor__notification-close"
			aria-label="Dismiss error"
			onClick={onClose}
			data-testid="notification-close"
		>
			×
		</button>
	</div>
));
