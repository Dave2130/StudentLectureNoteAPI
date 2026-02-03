using System.Security.Cryptography;

namespace StudentLectureNoteAPI.Helpers
{
    public class OtpService
    {
        public string GenerateOtp()
        {
            using var rng = RandomNumberGenerator.Create();
            var bytes = new byte[4];
            rng.GetBytes(bytes);
            return (BitConverter.ToUInt32(bytes, 0) % 1_000_000).ToString("D6");
        }
    }
}
