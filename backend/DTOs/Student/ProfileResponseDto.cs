namespace StudentLectureNoteAPI.DTOs.Student
{
    public class ProfileResponseDto
    {
        public string Id { get; set; } = null!;
        public string Email { get; set; } = null!;
        public string? FullName { get; set; }
        public string? Role { get; set; }
        public string? StudentId { get; set; } // Maps from StudentIdentificationNumber
        public int? SchoolId { get; set; }
        public string? SchoolName { get; set; }
        public int? CourseId { get; set; }
        public string? CourseName { get; set; }
        public int? AcademicYear { get; set; }
        public string? ProfilePictureUrl { get; set; }
        public bool IsDarkMode { get; set; }
        public bool EmailNotificationsEnabled { get; set; }
        public bool NoteRecommendationsEnabled { get; set; }
    }
}
