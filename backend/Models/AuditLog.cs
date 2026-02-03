using System;
using System.ComponentModel.DataAnnotations;

namespace StudentLectureNoteAPI.Models
{
    public class AuditLog
    {
        public int Id { get; set; }
        public string? UserId { get; set; }
        public virtual ApplicationUser? User { get; set; }
        
        [Required]
        [MaxLength(100)]
        public string Action { get; set; } = string.Empty; // e.g., "UPLOAD_DOCUMENT", "LOGIN", "DELETE_USER"

        [Required]
        [MaxLength(100)]
        public string EntityName { get; set; } = string.Empty; // e.g., "Document", "ApplicationUser"

        public string? EntityId { get; set; }

        public string? Details { get; set; } // Optional JSON or description

        public DateTimeOffset Timestamp { get; set; } = DateTimeOffset.UtcNow;
        
        [MaxLength(50)]
        public string? IpAddress { get; set; }
    }
}
