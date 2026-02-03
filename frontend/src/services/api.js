import api from '../shared/services/api-client';
export default api;

// Re-export specific services
// This file assumes the legacy role of a central export point to maintain backward compatibility
// while allowing the code to be refactored into modular services.

export * from './health.service';
export * from './school.service';
export * from './course.service';
export * from './document.service';
export * from './admin.service';
export * from './notification.service';
export * from './announcement.service';
export * from './infrastructure.service';
export * from './profile.service';

// Re-export utilities
export { getImageUrl } from '../utils/url';
