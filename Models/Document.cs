namespace StudentLectureNoteAPI.Models
{
    public class Document
    {
        public Guid Id { get; set; }
        public string Title { get; set; } = "";
        public string FileName { get; set; } = "";
        public string ContentType { get; set; } = "";
        public string Path { get; set; } = "";
        public DateTime UploadedAt { get; set; }
        public string UploadedById { get; set; } = "";
        public ApplicationUser UploadedBy { get; set; } = null!;
    }
}
