import React from 'react';
import './notification.scss';

interface NotificationProps {
	message: string;
	onClose: () => void;
}

export const Notification: React.FC<NotificationProps> = ({ message, onClose }) => (
	<div className="photo-editor__notification" role="alert" aria-live="polite">
		<span className="photo-editor__notification-text">{message}</span>
		<button
			type="button"
			className="photo-editor__notification-close"
			aria-label="Dismiss error"
			onClick={onClose}
		>
			×
		</button>
	</div>
);
