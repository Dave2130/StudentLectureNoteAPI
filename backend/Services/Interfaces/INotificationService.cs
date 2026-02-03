using System.Collections.Generic;
using System.Threading.Tasks;
using StudentLectureNoteAPI.Models;

namespace StudentLectureNoteAPI.Services.Interfaces
{
    public interface INotificationService
    {
        Task CreateNotificationAsync(string userId, string message, string? relatedEntityType = null, string? relatedEntityId = null, bool sendEmail = true);
        Task<IEnumerable<Notification>> GetUserNotificationsAsync(string userId);
        Task MarkAsReadAsync(int notificationId);
        Task NotifyCourseSubscribersAsync(int courseId, string message, string? relatedEntityType = null, string? relatedEntityId = null, bool sendEmail = true);
        Task NotifySchoolSubscribersAsync(int schoolId, string message, string? relatedEntityType = null, string? relatedEntityId = null, bool sendEmail = true);
    }
}
