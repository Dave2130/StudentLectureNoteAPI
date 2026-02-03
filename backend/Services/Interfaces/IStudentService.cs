using StudentLectureNoteAPI.DTOs.Common;
using StudentLectureNoteAPI.DTOs.Student;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace StudentLectureNoteAPI.Services.Interfaces
{
    public interface IStudentService
    {
        Task<StudentDto> CreateAsync(StudentCreateDto dto);
        Task<PagedResult<StudentDto>> GetAllAsync(PaginationParams pagination, string? keyword);
        Task<StudentDto> GetByIdAsync(string id);
        Task DeleteAsync(string id);
        Task DeleteByEmailAsync(string email);
    }
}
