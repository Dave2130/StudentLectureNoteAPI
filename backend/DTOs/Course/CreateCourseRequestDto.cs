public class CreateCourseRequestDto
{
    public string Title { get; set; } = null!;
    public string Description { get; set; } = null!;
    public int SchoolId { get; set; }
}