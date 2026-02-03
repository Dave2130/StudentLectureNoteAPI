using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace StudentLectureNoteAPI.Models
{
    public enum OtpPurpose
    {
        Login,
        Registration,
        PasswordReset
    }

    public class UserOtp
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public string UserId { get; set; } = string.Empty;
        
        [ForeignKey("UserId")]
        public virtual ApplicationUser User { get; set; } = null!;

        [Required]
        [MaxLength(6)]
        public string Code { get; set; } = string.Empty;

        public DateTimeOffset ExpiresAt { get; set; }
        
        public OtpPurpose Purpose { get; set; }

        public bool IsUsed { get; set; }

        public bool IsExpired => DateTimeOffset.UtcNow >= ExpiresAt;
        public bool IsValid => !IsUsed && !IsExpired;
    }
}
