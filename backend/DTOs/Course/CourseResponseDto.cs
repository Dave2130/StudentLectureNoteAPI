public class CourseResponseDto
{
    public int Id { get; set; }
    public string Title { get; set; } = null!;
    public string Description { get; set; } = null!;
    public int SchoolId { get; set; }
    public string? SchoolName { get; set; }
}