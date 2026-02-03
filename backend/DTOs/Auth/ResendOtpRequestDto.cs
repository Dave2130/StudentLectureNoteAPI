namespace StudentLectureNoteAPI.DTOs.Auth
{
    public class ResendOtpRequestDto
    {
        public string Email { get; set; } = string.Empty;
        public string? Purpose { get; set; }
    }
}