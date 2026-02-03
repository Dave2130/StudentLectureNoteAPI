namespace StudentLectureNoteAPI.DTOs.Document
{
    public class DocumentDto
    {
        public Guid Id { get; set; }
        public required string Title { get; set; }
        public required string FileName { get; set; }
        public long FileSize { get; set; }
        public string? FileExtension { get; set; }
        public string? Status { get; set; }
        public DateTimeOffset UploadedAt { get; set; }
        public string? UploadedById { get; set; }
        public string? UploadedByName { get; set; }
        public int? SchoolId { get; set; }
        public string? SchoolName { get; set; }
        public int? CourseId { get; set; }
        public string? CourseName { get; set; }
        public int? AcademicYear { get; set; }
        public int? Semester { get; set; }
        public string? NoteType { get; set; }
    }
}
