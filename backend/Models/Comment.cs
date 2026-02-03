using System;
using System.ComponentModel.DataAnnotations;

namespace StudentLectureNoteAPI.Models
{
    public class Comment
    {
        public int Id { get; set; }
        
        [Required]
        public Guid DocumentId { get; set; }
        public virtual Document Document { get; set; } = null!;

        [Required]
        public string UserId { get; set; } = string.Empty;
        public virtual ApplicationUser User { get; set; } = null!;

        [Required]
        [MaxLength(1000)]
        public string Content { get; set; } = string.Empty;

        public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;

        public bool IsModerated { get; set; } = false;
    }
}
