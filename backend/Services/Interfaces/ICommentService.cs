using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using StudentLectureNoteAPI.DTOs.Comment;

namespace StudentLectureNoteAPI.Services.Interfaces
{
    public interface ICommentService
    {
        Task<CommentDto> AddCommentAsync(CreateCommentRequest dto, string userId);
        Task<IEnumerable<CommentDto>> GetDocumentCommentsAsync(Guid documentId);
        Task DeleteCommentAsync(int commentId, string userId, bool isAdmin);
    }
}
