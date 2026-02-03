using StudentLectureNoteAPI.DTOs.Common;

namespace StudentLectureNoteAPI.DTOs.Document
{
    public class DocumentFilterParams : PaginationParams
    {
        public int? SchoolId { get; set; }
        public int? CourseId { get; set; }
        public int? Year { get; set; }
        public int? Semester { get; set; }
        public string? NoteType { get; set; }
        public string? Keyword { get; set; }
    }
}
