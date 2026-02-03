using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using StudentLectureNoteAPI.DTOs.Common;
using StudentLectureNoteAPI.DTOs.Document;

namespace StudentLectureNoteAPI.Services.Interfaces
{
    public interface IDocumentService
    {
        Task<DocumentDto> UploadAsync(CreateDocumentRequest dto, string userId);
        Task<DocumentDto> UpdateAsync(Guid id, CreateDocumentRequest dto, string userId);
        Task<PagedResult<DocumentDto>> GetAllAsync(PaginationParams pagination);
        Task<IEnumerable<DocumentDto>> GetMyDocumentsAsync(string userId);
        Task<PagedResult<DocumentDto>> GetAllWithFiltersAsync(DocumentFilterParams filter);
        Task<(byte[] Data, string ContentType, string FileName)> DownloadAsync(Guid id);
        Task DeleteAsync(Guid id);
        Task<bool> DeleteByUserAsync(Guid id, string userId); // Only owner can delete
    }
}
