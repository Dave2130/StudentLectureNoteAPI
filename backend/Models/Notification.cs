using System;
using System.ComponentModel.DataAnnotations;

namespace StudentLectureNoteAPI.Models
{
    public class Notification
    {
        public int Id { get; set; }
        
        [Required]
        public string UserId { get; set; } = string.Empty;
        public virtual ApplicationUser User { get; set; } = null!;

        [Required]
        [MaxLength(500)]
        public string Message { get; set; } = string.Empty;

        public bool IsRead { get; set; } = false;

        public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;

        [MaxLength(100)]
        public string? RelatedEntityType { get; set; } // e.g., "Document"

        public string? RelatedEntityId { get; set; }
    }
}
