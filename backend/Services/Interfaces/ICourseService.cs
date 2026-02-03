public interface ICourseService
{
    Task<CourseResponseDto> CreateAsync(CreateCourseRequestDto dto);
    Task<IEnumerable<CourseResponseDto>> BrowseAsync();
    Task<IEnumerable<CourseResponseDto>> GetBySchoolAsync(int schoolId);
    Task<IEnumerable<CourseResponseDto>> SearchAsync(string keyword);
    Task<IEnumerable<CourseResponseDto>> FilterAsync(string? keyword);
    Task<CourseResponseDto?> UpdateAsync(int id, UpdateCourseRequestDto dto);
    Task<bool> DeleteAsync(int id);
}