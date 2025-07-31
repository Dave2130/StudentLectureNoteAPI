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
            Description = dto.Description
        };
        _db.Courses.Add(course);
        await _db.SaveChangesAsync();

        return new CourseResponseDto
        {
            Id = course.Id,
            Title = course.Title,
            Description = course.Description
        };
    }

    public async Task<IEnumerable<CourseResponseDto>> BrowseAsync()
    {
        return await _db.Courses
            .Select(c => new CourseResponseDto
            {
                Id = c.Id,
                Title = c.Title,
                Description = c.Description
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

        _db.Courses.Remove(course);
        await _db.SaveChangesAsync();
        return true;
    }
}
