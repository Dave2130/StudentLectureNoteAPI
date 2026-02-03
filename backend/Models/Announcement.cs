using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace StudentLectureNoteAPI.Models
{
    public class Announcement
    {
        public int Id { get; set; }

        [Required]
        [MaxLength(200)]
        public string Title { get; set; } = string.Empty;

        [Required]
        [MaxLength(2000)]
        public string Content { get; set; } = string.Empty;

        public int? CourseId { get; set; }
        public virtual Course? Course { get; set; }

        public int? SchoolId { get; set; }
        public virtual School? School { get; set; }

        [Required]
        public string PostedById { get; set; } = string.Empty;
        public virtual ApplicationUser PostedBy { get; set; } = null!;

        public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
    }
}
