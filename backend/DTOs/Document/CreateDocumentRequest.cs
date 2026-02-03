using Microsoft.AspNetCore.Http;

namespace StudentLectureNoteAPI.DTOs.Document
{
    public class CreateDocumentRequest
    {
        public string Title { get; set; } = "";
        public IFormFile File { get; set; } = null!;
        public int? SchoolId { get; set; }
        public int? CourseId { get; set; }
        public int? AcademicYear { get; set; }
        public int? Semester { get; set; }
        public string? NoteType { get; set; }
    }
}
