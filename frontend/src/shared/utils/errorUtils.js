/**
 * Utility functions for extracting user-friendly error messages from API responses
 */

/**
 * Extracts a user-friendly error message from an API error response
 * @param {Error|Object} error - The error object from axios or catch block
 * @param {string} fallbackMessage - Default message if extraction fails
 * @returns {string} User-friendly error message
 */
export const extractErrorMessage = (error, fallbackMessage = 'An unexpected error occurred. Please try again.') => {
    // Check if error is undefined/null
    if (!error) return fallbackMessage;

    // Check for axios response error (most common case)
    if (error.response) {
        const { data, status } = error.response;

        // Handle common HTTP status codes with generic messages
        const statusMessages = {
            400: 'Invalid request. Please check your input.',
            401: 'Your session has expired. Please log in again.',
            403: 'You do not have permission to perform this action.',
            404: 'The requested resource was not found.',
            409: 'A conflict occurred. The resource may already exist.',
            422: 'Invalid data provided. Please check your input.',
            429: 'Too many requests. Please wait a moment and try again.',
            500: 'Server error. Please try again later.',
            502: 'Service temporarily unavailable. Please try again later.',
            503: 'Service temporarily unavailable. Please try again later.',
        };

        // Try to extract message from response data
        if (data) {
            // Backend returns { Message: "..." }
            if (data.Message) return data.Message;
            // Backend returns { message: "..." }
            if (data.message) return data.message;
            // Backend returns { error: "..." }
            if (data.error) return data.error;
            // Backend returns { errors: [...] } (validation errors)
            if (data.errors) {
                if (Array.isArray(data.errors)) {
                    return data.errors.join('. ');
                }
                if (typeof data.errors === 'object') {
                    // Handle ASP.NET validation errors: { fieldName: ["error1", "error2"] }
                    const messages = Object.values(data.errors).flat();
                    return messages.join('. ');
                }
            }
            // Backend returns { Errors: [...] }
            if (data.Errors) {
                if (Array.isArray(data.Errors)) {
                    return data.Errors.join('. ');
                }
            }
            // If data is a string
            if (typeof data === 'string') return data;
        }

        // Fall back to status-based message
        return statusMessages[status] || fallbackMessage;
    }

    // Handle network errors
    if (error.request) {
        return 'Unable to connect to the server. Please check your internet connection.';
    }

    // Handle error with message property
    if (error.message) {
        // Don't expose technical error messages to users
        if (error.message.includes('Network Error')) {
            return 'Unable to connect to the server. Please check your internet connection.';
        }
        if (error.message.includes('timeout')) {
            return 'Request timed out. Please try again.';
        }
        // For other messages, check if they're user-friendly
        if (error.message.length < 200 && !error.message.includes('Error:')) {
            return error.message;
        }
    }

    return fallbackMessage;
};

/**
 * Creates a standardized error object for use in components
 * @param {Error|Object} error - The raw error
 * @param {string} context - Context description (e.g., "loading courses")
 * @returns {Object} Standardized error object
 */
export const createErrorState = (error, context = '') => {
    const message = extractErrorMessage(error);
    const isNetworkError = error?.request && !error?.response;
    const isAuthError = error?.response?.status === 401;

    return {
        message: context ? `Error ${context}: ${message}` : message,
        isNetworkError,
        isAuthError,
        canRetry: isNetworkError || error?.response?.status >= 500,
        originalError: error
    };
};

export default extractErrorMessage;
