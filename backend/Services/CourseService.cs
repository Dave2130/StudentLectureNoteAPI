// Services/CourseService.cs
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using StudentLectureNoteAPI.Data;
using StudentLectureNoteAPI.DTOs.Course;
using StudentLectureNoteAPI.Models;
using StudentLectureNoteAPI.Services.Interfaces;

public class CourseService : ICourseService
{
    private readonly AppDbContext _db;
    public CourseService(AppDbContext db) => _db = db;

    public async Task<CourseResponseDto> CreateAsync(CreateCourseRequestDto dto)
    {
        var course = new Course
        {
            Title = dto.Title,
            Description = dto.Description,
            SchoolId = dto.SchoolId
        };
        _db.Courses.Add(course);
        await _db.SaveChangesAsync();

        // Load school name for the response
        var school = await _db.Schools.FindAsync(dto.SchoolId);

        return new CourseResponseDto
        {
            Id = course.Id,
            Title = course.Title,
            Description = course.Description,
            SchoolId = course.SchoolId,
            SchoolName = school?.Name
        };
    }

    public async Task<IEnumerable<CourseResponseDto>> BrowseAsync()
    {
        return await _db.Courses
            .Include(c => c.School)
            .Select(c => new CourseResponseDto
            {
                Id = c.Id,
                Title = c.Title,
                Description = c.Description,
                SchoolId = c.SchoolId,
                SchoolName = c.School != null ? c.School.Name : null
            })
            .ToListAsync();
    }

    public async Task<IEnumerable<CourseResponseDto>> GetBySchoolAsync(int schoolId)
    {
        return await _db.Courses
            .Where(c => c.SchoolId == schoolId)
            .Include(c => c.School)
            .Select(c => new CourseResponseDto
            {
                Id = c.Id,
                Title = c.Title,
                Description = c.Description,
                SchoolId = c.SchoolId,
                SchoolName = c.School != null ? c.School.Name : null
            })
            .ToListAsync();
    }

    public async Task<IEnumerable<CourseResponseDto>> SearchAsync(string keyword)
    {
        return await _db.Courses
            .Where(c => c.Title.Contains(keyword))
            .Select(c => new CourseResponseDto
            {
                Id = c.Id,
                Title = c.Title,
                Description = c.Description
            })
            .ToListAsync();
    }

    public async Task<IEnumerable<CourseResponseDto>> FilterAsync(string? keyword)
    {
        var q = _db.Courses.AsQueryable();
        if (!string.IsNullOrWhiteSpace(keyword))
            q = q.Where(c => c.Title.Contains(keyword));

        return await q
            .Select(c => new CourseResponseDto
            {
                Id = c.Id,
                Title = c.Title,
                Description = c.Description
            })
            .ToListAsync();
    }

    public async Task<CourseResponseDto?> UpdateAsync(int id, UpdateCourseRequestDto dto)
    {
        var course = await _db.Courses.FindAsync(id);
        if (course == null) return null;

        course.Title = dto.Title;
        course.Description = dto.Description;
        await _db.SaveChangesAsync();

        return new CourseResponseDto
        {
            Id = course.Id,
            Title = course.Title,
            Description = course.Description
        };
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var course = await _db.Courses.FindAsync(id);
        if (course == null) return false;

        // 1. Check for Documents
        var hasDocuments = await _db.Documents.AnyAsync(d => d.CourseId == id);
        if (hasDocuments)
        {
            throw new InvalidOperationException($"Cannot delete course '{course.Title}' because it contains documents. Please remove the documents first.");
        }

        // 2. Check for Students
        var hasStudents = await _db.StudentProfiles.AnyAsync(u => u.CourseId == id);
        if (hasStudents)
        {
             throw new InvalidOperationException($"Cannot delete course '{course.Title}' because students are currently enrolled in it.");
        }

        try
        {
            _db.Courses.Remove(course);
            await _db.SaveChangesAsync();
            return true;
        }
        catch (DbUpdateException)
        {
            // Fallback for any other constraint violations
            throw new InvalidOperationException($"Cannot delete course '{course.Title}' due to a system constraint violation. It may be referenced by other records.");
        }
    }
}
