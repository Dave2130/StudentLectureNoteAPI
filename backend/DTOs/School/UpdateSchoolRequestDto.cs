using System.ComponentModel.DataAnnotations;

namespace StudentLectureNoteAPI.DTOs.School
{
    public class UpdateSchoolRequestDto
    {
        [Required]
        public string Name { get; set; } = null!;
    }
}
