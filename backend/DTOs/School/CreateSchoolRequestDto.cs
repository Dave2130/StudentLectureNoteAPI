using System.ComponentModel.DataAnnotations;

namespace StudentLectureNoteAPI.DTOs.School
{
    public class CreateSchoolRequestDto
    {
        [Required]
        public string Name { get; set; } = null!;
    }
}
