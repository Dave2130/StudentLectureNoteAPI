using System.Collections.Generic;
using System.Threading.Tasks;
using StudentLectureNoteAPI.DTOs.Auth;

namespace StudentLectureNoteAPI.Services.Interfaces
{
    public interface IAuthService
    {
        Task RegisterAsync(RegisterRequestDto dto);
        Task<AuthResponseDto> LoginAsync(LoginRequestDto dto);
        Task<bool> VerifyOtpAsync(string otp);
        Task ResendOtpAsync(ResendOtpRequestDto dto);
        Task ForgotPasswordAsync(ForgotPasswordRequestDto dto);
        Task<bool> ResetPasswordAsync(ResetPasswordRequestDto dto);
        Task<IEnumerable<UserDto>> GetAllUsersAsync();
        Task<bool> DeleteUserByEmailAsync(string email);
    }
}
