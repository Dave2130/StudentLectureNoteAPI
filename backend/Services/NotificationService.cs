using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using StudentLectureNoteAPI.Data;
using StudentLectureNoteAPI.Models;
using StudentLectureNoteAPI.Services.Interfaces;

namespace StudentLectureNoteAPI.Services
{
    public class NotificationService : INotificationService
    {
        private readonly AppDbContext _context;
        private readonly EmailService _emailService;

        public NotificationService(AppDbContext context, EmailService emailService)
        {
            _context = context;
            _emailService = emailService;
        }

        public async Task CreateNotificationAsync(string userId, string message, string? relatedEntityType = null, string? relatedEntityId = null, bool sendEmail = true)
        {
            var notification = new Notification
            {
                UserId = userId,
                Message = message,
                RelatedEntityType = relatedEntityType,
                RelatedEntityId = relatedEntityId
            };

            _context.Notifications.Add(notification);
            await _context.SaveChangesAsync();

            // Check if user wants email for direct notifications (optional enhancement)
            if (sendEmail)
            {
                var profile = await _context.StudentProfiles.FindAsync(userId);
                if (profile != null && profile.EmailNotificationsEnabled)
                {
                    var user = await _context.Users.FindAsync(userId);
                    if (user?.Email != null)
                    {
                        await _emailService.SendAsync(user.Email, "New Notification", message);
                    }
                }
            }
        }

        public async Task<IEnumerable<Notification>> GetUserNotificationsAsync(string userId)
        {
            return await _context.Notifications
                .Where(n => n.UserId == userId)
                .OrderByDescending(n => n.CreatedAt)
                .ToListAsync();
        }

        public async Task MarkAsReadAsync(int notificationId)
        {
            var notification = await _context.Notifications.FindAsync(notificationId);
            if (notification != null)
            {
                notification.IsRead = true;
                await _context.SaveChangesAsync();
            }
        }

        public async Task NotifyCourseSubscribersAsync(int courseId, string message, string? relatedEntityType = null, string? relatedEntityId = null, bool sendEmail = true)
        {
            var course = await _context.Courses.Include(c => c.School).FirstOrDefaultAsync(c => c.Id == courseId);
            if (course?.School == null || course.School.Name != "School of Technology") return;

            // Find all students enrolled in this course with their profiles
            var subscribers = await _context.StudentProfiles
                .Include(s => s.User)
                .Where(s => s.CourseId == courseId)
                .ToListAsync();

            if (!subscribers.Any()) return;

            var notifications = subscribers.Select(s => new Notification
            {
                UserId = s.UserId,
                Message = message,
                RelatedEntityType = relatedEntityType,
                RelatedEntityId = relatedEntityId
            });

            _context.Notifications.AddRange(notifications);
            await _context.SaveChangesAsync();

            // Send Emails to those who have them enabled
            if (sendEmail)
            {
                foreach (var sub in subscribers.Where(s => s.EmailNotificationsEnabled && s.User?.Email != null))
                {
                    try
                    {
                        await _emailService.SendAsync(sub.User.Email!, "NotePortal Course Notification", message);
                    }
                    catch
                    {
                        // Log error but don't fail the whole process
                    }
                }
            }
        }

        public async Task NotifySchoolSubscribersAsync(int schoolId, string message, string? relatedEntityType = null, string? relatedEntityId = null, bool sendEmail = true)
        {
            var school = await _context.Schools.FindAsync(schoolId);
            if (school == null || school.Name != "School of Technology") return;

            // Find all students enrolled in this school with their profiles
            var subscribers = await _context.StudentProfiles
                .Include(s => s.User)
                .Where(s => s.SchoolId == schoolId)
                .ToListAsync();

            if (!subscribers.Any()) return;

            var notifications = subscribers.Select(s => new Notification
            {
                UserId = s.UserId,
                Message = message,
                RelatedEntityType = relatedEntityType,
                RelatedEntityId = relatedEntityId
            });

            _context.Notifications.AddRange(notifications);
            await _context.SaveChangesAsync();

            // Send Emails to those who have them enabled
            if (sendEmail)
            {
                foreach (var sub in subscribers.Where(s => s.EmailNotificationsEnabled && s.User?.Email != null))
                {
                    try
                    {
                        await _emailService.SendAsync(sub.User.Email!, "NotePortal School Notification", message);
                    }
                    catch
                    {
                        // Log error but don't fail the whole process
                    }
                }
            }
        }
    }
}
