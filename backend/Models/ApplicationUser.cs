using Microsoft.AspNetCore.Identity;

namespace StudentLectureNoteAPI.Models
{
    public class ApplicationUser : IdentityUser
    {
        // Navigation to Student Profile
        public virtual StudentProfile? StudentProfile { get; set; }
        
        // Navigation to Refresh Tokens
        public virtual ICollection<UserRefreshToken> RefreshTokens { get; set; } = new List<UserRefreshToken>();

        // Navigation to OTPs
        public virtual ICollection<UserOtp> UserOtps { get; set; } = new List<UserOtp>();

        public string? ProfilePictureUrl { get; set; }
    }
}
