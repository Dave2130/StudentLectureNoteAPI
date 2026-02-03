using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace StudentLectureNoteAPI.DTOs.Comment
{
    public class CommentDto
    {
        public int Id { get; set; }
        public Guid DocumentId { get; set; }
        public string UserId { get; set; } = string.Empty;
        public string UserName { get; set; } = string.Empty;
        public string Content { get; set; } = string.Empty;
        public DateTimeOffset CreatedAt { get; set; }
        public bool IsModerated { get; set; }
    }

    public class CreateCommentRequest
    {
        public Guid DocumentId { get; set; }
        public string Content { get; set; } = string.Empty;
    }
}
