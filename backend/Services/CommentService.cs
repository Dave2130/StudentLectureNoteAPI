using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using StudentLectureNoteAPI.Data;
using StudentLectureNoteAPI.DTOs.Comment;
using StudentLectureNoteAPI.Models;
using StudentLectureNoteAPI.Services.Interfaces;

namespace StudentLectureNoteAPI.Services
{
    public class CommentService : ICommentService
    {
        private readonly AppDbContext _context;
        private readonly IAuditService _audit;

        public CommentService(AppDbContext context, IAuditService audit)
        {
            _context = context;
            _audit = audit;
        }

        public async Task<CommentDto> AddCommentAsync(CreateCommentRequest dto, string userId)
        {
            var comment = new Comment
            {
                DocumentId = dto.DocumentId,
                UserId = userId,
                Content = dto.Content,
                CreatedAt = DateTimeOffset.UtcNow
            };

            _context.Comments.Add(comment);
            await _context.SaveChangesAsync();

            var user = await _context.Users.Include(u => u.StudentProfile).FirstOrDefaultAsync(u => u.Id == userId);

            await _audit.LogAsync("ADD_COMMENT", "Comment", comment.Id.ToString(), $"Doc: {dto.DocumentId}");

            return new CommentDto
            {
                Id = comment.Id,
                DocumentId = comment.DocumentId,
                UserId = comment.UserId,
                UserName = user?.StudentProfile?.FullName ?? user?.Email ?? "Unknown",
                Content = comment.Content,
                CreatedAt = comment.CreatedAt,
                IsModerated = comment.IsModerated
            };
        }

        public async Task<IEnumerable<CommentDto>> GetDocumentCommentsAsync(Guid documentId)
        {
            return await _context.Comments
                .Include(c => c.User)
                    .ThenInclude(u => u.StudentProfile)
                .Where(c => c.DocumentId == documentId)
                .OrderByDescending(c => c.CreatedAt)
                .Select(c => new CommentDto
                {
                    Id = c.Id,
                    DocumentId = c.DocumentId,
                    UserId = c.UserId,
                    UserName = c.User.StudentProfile != null ? c.User.StudentProfile.FullName : (c.User.Email ?? "Unknown"),
                    Content = c.Content,
                    CreatedAt = c.CreatedAt,
                    IsModerated = c.IsModerated
                })
                .ToListAsync();
        }

        public async Task DeleteCommentAsync(int commentId, string userId, bool isAdmin)
        {
            var comment = await _context.Comments.FindAsync(commentId)
                          ?? throw new Exception("Comment not found");

            if (comment.UserId != userId && !isAdmin)
                throw new UnauthorizedAccessException("Not allowed to delete this comment");

            _context.Comments.Remove(comment);
            await _context.SaveChangesAsync();

            await _audit.LogAsync("DELETE_COMMENT", "Comment", commentId.ToString(), $"By: {userId} (Admin: {isAdmin})");
        }
    }
}
