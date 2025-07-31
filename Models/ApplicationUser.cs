using Microsoft.AspNetCore.Identity;

namespace StudentLectureNoteAPI.Models
{
    public class ApplicationUser : IdentityUser
    {
        // Make FullName nullable to avoid database errors
        public string? FullName { get; set; }

        public string? Role { get; set; }
        public string? OtpCode { get; set; }
        public DateTime? OtpExpiry { get; set; }
    }
}
