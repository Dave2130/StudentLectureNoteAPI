using System;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using StudentLectureNoteAPI.Data;
using StudentLectureNoteAPI.DTOs.Analytics;
using StudentLectureNoteAPI.Services.Interfaces;

namespace StudentLectureNoteAPI.Services
{
    public class AnalyticsService : IAnalyticsService
    {
        private readonly AppDbContext _context;

        public AnalyticsService(AppDbContext context)
        {
            _context = context;
        }

        public async Task<AdminStatsDto> GetAdminStatsAsync()
        {
            var stats = new AdminStatsDto();

            stats.TotalStudents = await _context.Users.CountAsync(); // Simplified; filtering by role is better
            stats.TotalDocuments = await _context.Documents.CountAsync();
            stats.TotalSchools = await _context.Schools.CountAsync();

            // Top Notes by Downloads (using AuditLogs)
            stats.TopNotes = await _context.AuditLogs
                .Where(l => l.Action == "DOWNLOAD_DOCUMENT")
                .GroupBy(l => l.EntityId)
                .Select(g => new TopNoteDto
                {
                    Title = _context.Documents.Where(d => d.Id.ToString() == g.Key).Select(d => d.Title).FirstOrDefault() ?? "Unknown",
                    DownloadCount = g.Count()
                })
                .OrderByDescending(x => x.DownloadCount)
                .Take(5)
                .ToListAsync();

            // Active Courses by Uploads
            stats.ActiveCourses = await _context.Documents
                .Where(d => d.CourseId != null)
                .GroupBy(d => d.Course!.Title)
                .Select(g => new ActiveCourseDto
                {
                    CourseTitle = g.Key,
                    NoteCount = g.Count()
                })
                .OrderByDescending(x => x.NoteCount)
                .Take(5)
                .ToListAsync();

            // Recent Logs
            stats.RecentSystemLogs = await _context.AuditLogs
                .OrderByDescending(l => l.Timestamp)
                .Take(10)
                .Select(l => new RecentActivityDto
                {
                    Action = l.Action,
                    Details = l.Details ?? l.EntityName,
                    Timestamp = l.Timestamp.ToString("g")
                })
                .ToListAsync();

            return stats;
        }
    }
}
