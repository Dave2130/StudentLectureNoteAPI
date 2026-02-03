using System;
using System.ComponentModel.DataAnnotations;

namespace StudentLectureNoteAPI.DTOs.Announcement
{
    public class AnnouncementDto
    {
        public int Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Content { get; set; } = string.Empty;
        public int? CourseId { get; set; }
        public string? CourseName { get; set; }
        public int? SchoolId { get; set; }
        public string? SchoolName { get; set; }
        public string PostedById { get; set; } = string.Empty;
        public string PostedByName { get; set; } = string.Empty;
        public DateTimeOffset CreatedAt { get; set; }
    }

    public class CreateAnnouncementRequest
    {
        [Required]
        [MaxLength(200)]
        public string Title { get; set; } = string.Empty;

        [Required]
        [MaxLength(2000)]
        public string Content { get; set; } = string.Empty;

        public int? CourseId { get; set; }
        public int? SchoolId { get; set; }
    }
}
