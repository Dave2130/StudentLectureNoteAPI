using StudentLectureNoteAPI.DTOs.Student;

namespace StudentLectureNoteAPI.Services.Interfaces
{
    public interface IStudentService
    {
        Task<StudentDto> CreateAsync(StudentCreateDto dto);
        Task<IEnumerable<StudentDto>> GetAllAsync();
        Task<StudentDto> GetByIdAsync(string id);
        Task DeleteAsync(string id);
        Task DeleteByEmailAsync(string email);

    }
}
