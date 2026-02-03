namespace StudentLectureNoteAPI.DTOs.Auth
{
    public class AuthResponseDto
    {
        public string Token { get; set; } = "";
        public string RefreshToken { get; set; } = "";
        public string Role { get; set; } = "";
        public string Email { get; set; } = "";
        public DateTimeOffset ExpiresAt { get; set; }
    }
}
