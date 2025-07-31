public class CourseResponseDto
{
    public int Id { get; set; }    // ← int, not Guid
    public string Title { get; set; } = null!;
    public string Description { get; set; } = null!;
}