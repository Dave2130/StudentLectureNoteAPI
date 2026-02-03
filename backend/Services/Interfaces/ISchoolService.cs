using StudentLectureNoteAPI.DTOs.School;

namespace StudentLectureNoteAPI.Services.Interfaces
{
    public interface ISchoolService
    {
        Task<IEnumerable<SchoolResponseDto>> GetAllAsync();
        Task<SchoolResponseDto?> GetByIdAsync(int id);
        Task<SchoolResponseDto> CreateAsync(CreateSchoolRequestDto dto);
        Task<SchoolResponseDto?> UpdateAsync(int id, UpdateSchoolRequestDto dto);
        Task<bool> DeleteAsync(int id);
    }
}
