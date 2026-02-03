using System.ComponentModel.DataAnnotations;

namespace StudentLectureNoteAPI.DTOs.Student
{
    public class UpdateProfileRequestDto
    {
        public string? FullName { get; set; }
        public string? StudentId { get; set; }
        public int? SchoolId { get; set; }
        public int? CourseId { get; set; }
        public int? AcademicYear { get; set; }
        public bool? IsDarkMode { get; set; }
        public bool? EmailNotificationsEnabled { get; set; }
        public bool? NoteRecommendationsEnabled { get; set; }
    }
}
