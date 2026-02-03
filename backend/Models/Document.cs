namespace StudentLectureNoteAPI.Models
{
    public enum DocumentStatus
    {
        Pending,
        Approved,
        Rejected,
        Flagged,
        Archived
    }

    public class Document
    {
        public Guid Id { get; set; }
        public string Title { get; set; } = "";
        public string FileName { get; set; } = "";
        public string ContentType { get; set; } = "";
        public string Path { get; set; } = "";
        public long FileSize { get; set; }
        public string FileExtension { get; set; } = "";
        public DocumentStatus Status { get; set; } = DocumentStatus.Pending;

        public DateTimeOffset UploadedAt { get; set; } = DateTimeOffset.UtcNow;
        public string UploadedById { get; set; } = "";
        public ApplicationUser UploadedBy { get; set; } = null!;

        // Categorization
        public int? SchoolId { get; set; }
        public virtual School? School { get; set; }

        public int? CourseId { get; set; }
        public virtual Course? Course { get; set; }

        public int? AcademicYear { get; set; }
        public int? Semester { get; set; }
        public string? NoteType { get; set; }
    }
}
