const API_ROOT = import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL.replace('/api', '') : 'http://localhost:5176';

/**
 * Safely constructs a full URL for an image path.
 * Handles duplicate base URLs, missing paths, and absolute URLs.
 * @param {string} path - The relative path or full URL of the image.
 * @returns {string|null} The full URL or null if path is invalid.
 */
export const getImageUrl = (path) => {
    if (!path) return null;

    // If it's already a full URL, return it
    if (path.startsWith('http://') || path.startsWith('https://')) {
        return path;
    }

    try {
        // Construct URL using URL API to handle slashes correctly
        // API_ROOT might or might not have a trailing slash, path might or might not have leading slash
        // The URL constructor handles this cleaner than manual string concatenation
        const baseUrl = API_ROOT;
        const fullUrl = new URL(path, baseUrl).toString();
        return fullUrl;
    } catch (e) {
        console.error('Error constructing image URL:', e);
        return null;
    }
};
