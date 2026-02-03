using System;

namespace StudentLectureNoteAPI.Models
{
    public class Course
    {
        public int Id { get; set; }  // int type for database identity
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;

        // Foreign key for School
        public int SchoolId { get; set; }
        public School? School { get; set; }
    }
}
