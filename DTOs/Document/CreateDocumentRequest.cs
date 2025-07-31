using Microsoft.AspNetCore.Http;

namespace StudentLectureNoteAPI.DTOs.Document
{
    public class CreateDocumentRequest
    {
        public string Title { get; set; } = "";
        public IFormFile File { get; set; } = null!;
    }
}
