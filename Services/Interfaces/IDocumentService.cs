using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using StudentLectureNoteAPI.DTOs.Document;

namespace StudentLectureNoteAPI.Services.Interfaces
{
    public interface IDocumentService
    {
        Task<DocumentDto> UploadAsync(CreateDocumentRequest dto, string userId);
        Task<IEnumerable<DocumentDto>> GetAllAsync();
        Task<(byte[] Data, string ContentType, string FileName)> DownloadAsync(Guid id);
        Task DeleteAsync(Guid id);
    }
}
