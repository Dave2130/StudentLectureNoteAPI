using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using StudentLectureNoteAPI.Data;
using StudentLectureNoteAPI.DTOs.Announcement;
using StudentLectureNoteAPI.Models;
using StudentLectureNoteAPI.Services.Interfaces;

namespace StudentLectureNoteAPI.Services
{
    public class AnnouncementService : IAnnouncementService
    {
        private readonly AppDbContext _db;
        private readonly INotificationService _notifications;

        public AnnouncementService(AppDbContext db, INotificationService notifications)
        {
            _db = db;
            _notifications = notifications;
        }

        public async Task<AnnouncementDto> CreateAnnouncementAsync(CreateAnnouncementRequest dto, string userId)
        {
            var announcement = new Announcement
            {
                Title = dto.Title,
                Content = dto.Content,
                CourseId = dto.CourseId,
                SchoolId = dto.SchoolId,
                PostedById = userId,
                CreatedAt = DateTimeOffset.UtcNow
            };

            _db.Announcements.Add(announcement);
            await _db.SaveChangesAsync();

            // Trigger Notifications
            if (dto.CourseId.HasValue)
            {
                await _notifications.NotifyCourseSubscribersAsync(
                    dto.CourseId.Value,
                    $"New Announcement: {dto.Title}",
                    "Announcement",
                    announcement.Id.ToString(),
                    sendEmail: false
                );
            }
            else if (dto.SchoolId.HasValue)
            {
                await _notifications.NotifySchoolSubscribersAsync(
                    dto.SchoolId.Value,
                    $"New School Announcement: {dto.Title}",
                    "Announcement",
                    announcement.Id.ToString(),
                    sendEmail: false
                );
            }

            var poster = await _db.Users.Include(u => u.StudentProfile).FirstOrDefaultAsync(u => u.Id == userId);

            return new AnnouncementDto
            {
                Id = announcement.Id,
                Title = announcement.Title,
                Content = announcement.Content,
                CourseId = announcement.CourseId,
                SchoolId = announcement.SchoolId,
                PostedById = announcement.PostedById,
                PostedByName = poster?.StudentProfile?.FullName ?? poster?.Email ?? "Unknown",
                CreatedAt = announcement.CreatedAt
            };
        }

        public async Task<IEnumerable<AnnouncementDto>> GetAnnouncementsAsync(int? schoolId = null, int? courseId = null)
        {
            var query = _db.Announcements
                .Include(a => a.PostedBy)
                    .ThenInclude(u => u.StudentProfile)
                .Include(a => a.Course)
                .Include(a => a.School)
                .AsNoTracking();

            if (schoolId.HasValue)
                query = query.Where(a => a.SchoolId == schoolId.Value);
            
            if (courseId.HasValue)
                query = query.Where(a => a.CourseId == courseId.Value);

            return await query
                .OrderByDescending(a => a.CreatedAt)
                .Select(a => new AnnouncementDto
                {
                    Id = a.Id,
                    Title = a.Title,
                    Content = a.Content,
                    CourseId = a.CourseId,
                    CourseName = a.Course != null ? a.Course.Title : null,
                    SchoolId = a.SchoolId,
                    SchoolName = a.School != null ? a.School.Name : null,
                    PostedById = a.PostedById,
                    PostedByName = a.PostedBy.StudentProfile != null ? a.PostedBy.StudentProfile.FullName : (a.PostedBy.Email ?? "Unknown"),
                    CreatedAt = a.CreatedAt
                })
                .ToListAsync();
        }

        public async Task<AnnouncementDto?> GetByIdAsync(int id)
        {
            var a = await _db.Announcements
                .Include(a => a.PostedBy)
                    .ThenInclude(u => u.StudentProfile)
                .Include(a => a.Course)
                .Include(a => a.School)
                .FirstOrDefaultAsync(x => x.Id == id);

            if (a == null) return null;

            return new AnnouncementDto
            {
                Id = a.Id,
                Title = a.Title,
                Content = a.Content,
                CourseId = a.CourseId,
                CourseName = a.Course != null ? a.Course.Title : null,
                SchoolId = a.SchoolId,
                SchoolName = a.School != null ? a.School.Name : null,
                PostedById = a.PostedById,
                PostedByName = a.PostedBy.StudentProfile != null ? a.PostedBy.StudentProfile.FullName : (a.PostedBy.Email ?? "Unknown"),
                CreatedAt = a.CreatedAt
            };
        }

        public async Task DeleteAsync(int id)
        {
            var a = await _db.Announcements.FindAsync(id);
            if (a != null)
            {
                _db.Announcements.Remove(a);
                await _db.SaveChangesAsync();
            }
        }
    }
}
