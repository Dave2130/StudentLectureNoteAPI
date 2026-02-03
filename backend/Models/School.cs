using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace StudentLectureNoteAPI.Models
{
    public class School
    {
        public int Id { get; set; }
        
        [Required]
        public string Name { get; set; } = string.Empty;

        // Navigation property for related courses
        public ICollection<Course> Courses { get; set; } = new List<Course>();
    }
}
