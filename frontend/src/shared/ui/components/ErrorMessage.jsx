import { Alert, Snackbar } from '@mui/material';

/**
 * Reusable error message component with consistent styling
 * @param {string} message - The error message to display
 * @param {string} type - 'error' | 'warning' | 'info' | 'success'
 * @param {function} onDismiss - Optional callback to dismiss the error
 * @param {boolean} dismissible - Whether the error can be dismissed
 */
const ErrorMessage = ({
    message,
    type = 'error',
    onDismiss,
    dismissible = true,
}) => {
    if (!message) return null;

    return (
        <Alert
            severity={type}
            onClose={dismissible ? onDismiss : undefined}
            sx={{ mb: 2, borderRadius: 2 }}
        >
            {message}
        </Alert>
    );
};

export default ErrorMessage;
