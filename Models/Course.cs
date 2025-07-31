using System;

namespace StudentLectureNoteAPI.Models
{
    public class Course
    {
        public int Id { get; set; }  // int type for database identity
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;  // Added to fix CreatedAt errors
    }
}
