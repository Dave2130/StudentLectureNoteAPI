using Microsoft.EntityFrameworkCore;
using StudentLectureNoteAPI.Data;
using StudentLectureNoteAPI.DTOs.School;
using StudentLectureNoteAPI.Models;
using StudentLectureNoteAPI.Services.Interfaces;

namespace StudentLectureNoteAPI.Services
{
    public class SchoolService : ISchoolService
    {
        private readonly AppDbContext _db;
        public SchoolService(AppDbContext db) => _db = db;

        public async Task<IEnumerable<SchoolResponseDto>> GetAllAsync()
        {
            return await _db.Schools
                .AsNoTracking()
                .Select(s => new SchoolResponseDto
                {
                    Id = s.Id,
                    Name = s.Name
                })
                .ToListAsync();
        }

        public async Task<SchoolResponseDto?> GetByIdAsync(int id)
        {
            var school = await _db.Schools.FindAsync(id);
            if (school == null) return null;

            return new SchoolResponseDto
            {
                Id = school.Id,
                Name = school.Name
            };
        }

        public async Task<SchoolResponseDto> CreateAsync(CreateSchoolRequestDto dto)
        {
            var school = new School
            {
                Name = dto.Name
            };
            _db.Schools.Add(school);
            await _db.SaveChangesAsync();

            return new SchoolResponseDto
            {
                Id = school.Id,
                Name = school.Name
            };
        }

        public async Task<SchoolResponseDto?> UpdateAsync(int id, UpdateSchoolRequestDto dto)
        {
            var school = await _db.Schools.FindAsync(id);
            if (school == null) return null;

            school.Name = dto.Name;
            await _db.SaveChangesAsync();

            return new SchoolResponseDto
            {
                Id = school.Id,
                Name = school.Name
            };
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var school = await _db.Schools.FindAsync(id);
            if (school == null) return false;

            // 1. Check for Documents
            var hasDocuments = await _db.Documents.AnyAsync(d => d.SchoolId == id);
            if (hasDocuments)
            {
                throw new InvalidOperationException($"Cannot delete school '{school.Name}' because it contains documents. Please remove the documents first.");
            }

            // 2. Check for Students
            var hasStudents = await _db.StudentProfiles.AnyAsync(u => u.SchoolId == id);
            if (hasStudents)
            {
                throw new InvalidOperationException($"Cannot delete school '{school.Name}' because students are currently enrolled in it.");
            }

            // 3. Check for Courses (Child dependencies)
            var hasCourses = await _db.Courses.AnyAsync(c => c.SchoolId == id);
            if (hasCourses)
            {
                throw new InvalidOperationException($"Cannot delete school '{school.Name}' because it has courses associated with it. Please delete the courses first.");
            }

            try 
            {
                _db.Schools.Remove(school);
                await _db.SaveChangesAsync();
                return true;
            }
            catch (DbUpdateException)
            {
                // Fallback for any other constraint violations
                throw new InvalidOperationException($"Cannot delete school '{school.Name}' due to a system constraint violation. It may be referenced by other records.");
            }
        }
    }
}
