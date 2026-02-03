using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace StudentLectureNoteAPI.Models
{
    public class StudentProfile
    {
        [Key, ForeignKey("User")]
        public string UserId { get; set; } = string.Empty;
        public virtual ApplicationUser User { get; set; } = null!;

        [MaxLength(100)]
        public string? FullName { get; set; }

        [MaxLength(50)]
        public string? StudentIdentificationNumber { get; set; }

        public int? SchoolId { get; set; }
        public virtual School? School { get; set; }

        public int? CourseId { get; set; }
        public virtual Course? Course { get; set; }

        public int? AcademicYear { get; set; } // e.g., 1, 2, 3, 4
        
        // App Preferences
        public bool IsDarkMode { get; set; } = false;
        public bool EmailNotificationsEnabled { get; set; } = true;
        public bool NoteRecommendationsEnabled { get; set; } = true;

        public DateTimeOffset UpdatedAt { get; set; } = DateTimeOffset.UtcNow;
    }
}
