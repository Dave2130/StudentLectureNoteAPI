namespace StudentLectureNoteAPI.DTOs.Document
{
    public class DocumentDto
    {
        public Guid Id { get; set; }
        public required string Title { get; set; }
        public required string FileName { get; set; }
        public DateTime UploadedAt { get; set; }
    }
}
