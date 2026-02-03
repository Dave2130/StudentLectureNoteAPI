using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Hosting;
using Microsoft.EntityFrameworkCore;
using StudentLectureNoteAPI.Data;
using StudentLectureNoteAPI.DTOs.Common;
using StudentLectureNoteAPI.DTOs.Document;
using StudentLectureNoteAPI.Models;
using StudentLectureNoteAPI.Services.Interfaces;

namespace StudentLectureNoteAPI.Services
{
    public class DocumentService : IDocumentService
    {
        private readonly AppDbContext _db;
        private readonly IWebHostEnvironment _env;
        private readonly IAuditService _audit;
        private readonly INotificationService _notifications;

        public DocumentService(
            AppDbContext db,
            IWebHostEnvironment env,
            IAuditService audit,
            INotificationService notifications)
        {
            _db = db;
            _env = env;
            _audit = audit;
            _notifications = notifications;
        }

        public async Task<DocumentDto> UploadAsync(CreateDocumentRequest dto, string userId)
        {
            // Verify user exists to avoid FK constraint violation (e.g., orphaned tokens)
            var userExists = await _db.Users.AnyAsync(u => u.Id == userId);
            if (!userExists)
                throw new Exception("Unauthorized: Your user account was not found. Please log in again.");

            var uploadsFolder = Path.Combine(_env.ContentRootPath, "Uploads");
            if (!Directory.Exists(uploadsFolder))
                Directory.CreateDirectory(uploadsFolder);

            var uniqueName = $"{Guid.NewGuid()}_{dto.File.FileName}";
            var filePath = Path.Combine(uploadsFolder, uniqueName);

            await using (var stream = new FileStream(filePath, FileMode.Create))
                await dto.File.CopyToAsync(stream);

            var doc = new Document
            {
                Id = Guid.NewGuid(),
                Title = dto.Title,
                FileName = dto.File.FileName,
                ContentType = dto.File.ContentType,
                Path = filePath,
                FileSize = dto.File.Length,
                FileExtension = Path.GetExtension(dto.File.FileName),
                Status = DocumentStatus.Pending,
                UploadedAt = DateTimeOffset.UtcNow,
                UploadedById = userId,
                SchoolId = dto.SchoolId,
                CourseId = dto.CourseId,
                AcademicYear = dto.AcademicYear,
                Semester = dto.Semester,
                NoteType = dto.NoteType
            };

            _db.Documents.Add(doc);
            await _db.SaveChangesAsync();

            await _audit.LogAsync(
                "UPLOAD_DOCUMENT",
                "Document",
                doc.Id.ToString(),
                $"Title: {doc.Title}"
            );

            if (doc.CourseId.HasValue)
            {
                await _notifications.NotifyCourseSubscribersAsync(
                    doc.CourseId.Value,
                    $"New note uploaded: {doc.Title}",
                    "Document",
                    doc.Id.ToString()
                );
            }

            var school = dto.SchoolId.HasValue
                ? await _db.Schools.FindAsync(dto.SchoolId.Value)
                : null;

            var course = dto.CourseId.HasValue
                ? await _db.Courses.FindAsync(dto.CourseId.Value)
                : null;

            var uploader = await _db.Users
                .Include(u => u.StudentProfile)
                .FirstOrDefaultAsync(u => u.Id == userId);

            return new DocumentDto
            {
                Id = doc.Id,
                Title = doc.Title,
                FileName = doc.FileName,
                FileSize = doc.FileSize,
                FileExtension = doc.FileExtension,
                Status = doc.Status.ToString(),
                UploadedAt = doc.UploadedAt,
                UploadedById = doc.UploadedById,
                UploadedByName = uploader?.StudentProfile?.FullName ?? uploader?.Email,
                SchoolId = doc.SchoolId,
                SchoolName = school?.Name,
                CourseId = doc.CourseId,
                CourseName = course?.Title,
                AcademicYear = doc.AcademicYear,
                Semester = doc.Semester,
                NoteType = doc.NoteType
            };
        }

        public async Task<DocumentDto> UpdateAsync(Guid id, CreateDocumentRequest dto, string userId)
        {
            var doc = await _db.Documents.FindAsync(id)
                      ?? throw new Exception("Document not found");

            doc.Title = dto.Title;
            doc.SchoolId = dto.SchoolId;
            doc.CourseId = dto.CourseId;
            doc.AcademicYear = dto.AcademicYear;
            doc.Semester = dto.Semester;
            doc.NoteType = dto.NoteType;

            if (dto.File != null)
            {
                if (File.Exists(doc.Path))
                    File.Delete(doc.Path);

                var uploadsFolder = Path.Combine(_env.ContentRootPath, "Uploads");
                var uniqueName = $"{Guid.NewGuid()}_{dto.File.FileName}";
                var filePath = Path.Combine(uploadsFolder, uniqueName);

                await using (var stream = new FileStream(filePath, FileMode.Create))
                    await dto.File.CopyToAsync(stream);

                doc.Path = filePath;
                doc.FileName = dto.File.FileName;
                doc.ContentType = dto.File.ContentType;
                doc.FileSize = dto.File.Length;
                doc.FileExtension = Path.GetExtension(dto.File.FileName);
            }

            await _db.SaveChangesAsync();

            await _audit.LogAsync(
                "UPDATE_DOCUMENT",
                "Document",
                doc.Id.ToString(),
                $"Updated title: {doc.Title}"
            );

            if (doc.CourseId.HasValue)
            {
                await _notifications.NotifyCourseSubscribersAsync(
                    doc.CourseId.Value,
                    $"Note updated: {doc.Title}",
                    "Document",
                    doc.Id.ToString()
                );
            }

            var school = doc.SchoolId.HasValue
                ? await _db.Schools.FindAsync(doc.SchoolId.Value)
                : null;

            var course = doc.CourseId.HasValue
                ? await _db.Courses.FindAsync(doc.CourseId.Value)
                : null;

            var uploader = await _db.Users
                .Include(u => u.StudentProfile)
                .FirstOrDefaultAsync(u => u.Id == doc.UploadedById);

            return new DocumentDto
            {
                Id = doc.Id,
                Title = doc.Title,
                FileName = doc.FileName,
                FileSize = doc.FileSize,
                FileExtension = doc.FileExtension,
                Status = doc.Status.ToString(),
                UploadedAt = doc.UploadedAt,
                UploadedById = doc.UploadedById,
                UploadedByName = uploader?.StudentProfile?.FullName ?? uploader?.Email,
                SchoolId = doc.SchoolId,
                SchoolName = school?.Name,
                CourseId = doc.CourseId,
                CourseName = course?.Title,
                AcademicYear = doc.AcademicYear,
                Semester = doc.Semester,
                NoteType = doc.NoteType
            };
        }

        public async Task<PagedResult<DocumentDto>> GetAllAsync(PaginationParams pagination)
        {
            var query = _db.Documents
                .AsNoTracking()
                .Include(d => d.UploadedBy)
                    .ThenInclude(u => u.StudentProfile)
                .Include(d => d.School)
                .Include(d => d.Course);

            var totalCount = await query.CountAsync();

            var items = await query
                .OrderByDescending(d => d.UploadedAt)
                .Skip((pagination.PageNumber - 1) * pagination.PageSize)
                .Take(pagination.PageSize)
                .Select(d => new DocumentDto
                {
                    Id = d.Id,
                    Title = d.Title,
                    FileName = d.FileName,
                    FileSize = d.FileSize,
                    FileExtension = d.FileExtension,
                    Status = d.Status.ToString(),
                    UploadedAt = d.UploadedAt,
                    UploadedById = d.UploadedById,
                    UploadedByName = d.UploadedBy.StudentProfile != null
                        ? d.UploadedBy.StudentProfile.FullName
                        : d.UploadedBy.Email,
                    SchoolId = d.SchoolId,
                    SchoolName = d.School != null ? d.School.Name : null,
                    CourseId = d.CourseId,
                    CourseName = d.Course != null ? d.Course.Title : null,
                    AcademicYear = d.AcademicYear,
                    Semester = d.Semester,
                    NoteType = d.NoteType
                })
                .ToListAsync();

            return new PagedResult<DocumentDto>(
                items,
                totalCount,
                pagination.PageNumber,
                pagination.PageSize
            );
        }

        public async Task<IEnumerable<DocumentDto>> GetMyDocumentsAsync(string userId)
        {
            return await _db.Documents
                .AsNoTracking()
                .Include(d => d.School)
                .Include(d => d.Course)
                .Where(d => d.UploadedById == userId)
                .OrderByDescending(d => d.UploadedAt)
                .Select(d => new DocumentDto
                {
                    Id = d.Id,
                    Title = d.Title,
                    FileName = d.FileName,
                    FileSize = d.FileSize,
                    FileExtension = d.FileExtension,
                    Status = d.Status.ToString(),
                    UploadedAt = d.UploadedAt,
                    UploadedById = d.UploadedById,
                    SchoolId = d.SchoolId,
                    SchoolName = d.School != null ? d.School.Name : null,
                    CourseId = d.CourseId,
                    CourseName = d.Course != null ? d.Course.Title : null,
                    AcademicYear = d.AcademicYear,
                    Semester = d.Semester,
                    NoteType = d.NoteType
                })
                .ToListAsync();
        }

        public async Task<PagedResult<DocumentDto>> GetAllWithFiltersAsync(DocumentFilterParams filter)
        {
            var query = _db.Documents
                .AsNoTracking()
                .Include(d => d.UploadedBy)
                    .ThenInclude(u => u.StudentProfile)
                .Include(d => d.School)
                .Include(d => d.Course)
                .AsQueryable();

            if (filter.SchoolId.HasValue)
                query = query.Where(d => d.SchoolId == filter.SchoolId.Value);
            if (filter.CourseId.HasValue)
                query = query.Where(d => d.CourseId == filter.CourseId.Value);
            if (filter.Year.HasValue)
                query = query.Where(d => d.AcademicYear == filter.Year.Value);
            if (filter.Semester.HasValue)
                query = query.Where(d => d.Semester == filter.Semester.Value);
            if (!string.IsNullOrWhiteSpace(filter.NoteType))
                query = query.Where(d => d.NoteType == filter.NoteType);
            if (!string.IsNullOrWhiteSpace(filter.Keyword))
                query = query.Where(d =>
                    d.Title.ToLower().Contains(filter.Keyword.ToLower()) ||
                    d.FileName.ToLower().Contains(filter.Keyword.ToLower())
                );

            var totalCount = await query.CountAsync();

            var items = await query
                .OrderByDescending(d => d.UploadedAt)
                .Skip((filter.PageNumber - 1) * filter.PageSize)
                .Take(filter.PageSize)
                .Select(d => new DocumentDto
                {
                    Id = d.Id,
                    Title = d.Title,
                    FileName = d.FileName,
                    FileSize = d.FileSize,
                    FileExtension = d.FileExtension,
                    Status = d.Status.ToString(),
                    UploadedAt = d.UploadedAt,
                    UploadedById = d.UploadedById,
                    UploadedByName = d.UploadedBy.StudentProfile != null
                        ? d.UploadedBy.StudentProfile.FullName
                        : d.UploadedBy.Email,
                    SchoolId = d.SchoolId,
                    SchoolName = d.School != null ? d.School.Name : null,
                    CourseId = d.CourseId,
                    CourseName = d.Course != null ? d.Course.Title : null,
                    AcademicYear = d.AcademicYear,
                    Semester = d.Semester,
                    NoteType = d.NoteType
                })
                .ToListAsync();

            return new PagedResult<DocumentDto>(
                items,
                totalCount,
                filter.PageNumber,
                filter.PageSize
            );
        }

        public async Task<(byte[] Data, string ContentType, string FileName)> DownloadAsync(Guid id)
        {
            var doc = await _db.Documents.FindAsync(id)
                      ?? throw new Exception("Document not found");

            await _audit.LogAsync(
                "DOWNLOAD_DOCUMENT",
                "Document",
                id.ToString(),
                $"Title: {doc.Title}"
            );

            var data = await File.ReadAllBytesAsync(doc.Path);
            return (data, doc.ContentType, doc.FileName);
        }

        public async Task DeleteAsync(Guid id)
        {
            var doc = await _db.Documents.FindAsync(id)
                      ?? throw new Exception("Document not found");

            if (File.Exists(doc.Path))
                File.Delete(doc.Path);

            _db.Documents.Remove(doc);
            await _db.SaveChangesAsync();

            await _audit.LogAsync(
                "DELETE_DOCUMENT",
                "Document",
                id.ToString(),
                $"Deleted document: {doc.Title}"
            );
        }

        public async Task<bool> DeleteByUserAsync(Guid id, string userId)
        {
            var doc = await _db.Documents.FindAsync(id);
            if (doc == null || doc.UploadedById != userId)
                return false;

            if (File.Exists(doc.Path))
                File.Delete(doc.Path);

            _db.Documents.Remove(doc);
            await _db.SaveChangesAsync();
            return true;
        }
    }
}
