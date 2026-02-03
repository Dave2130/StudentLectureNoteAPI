using System.Collections.Generic;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Identity;
using StudentLectureNoteAPI.DTOs.Auth;
using StudentLectureNoteAPI.Models;

namespace StudentLectureNoteAPI.Services.Interfaces
{
    public interface IAuthService
    {
        Task RegisterAsync(RegisterRequestDto dto);
        Task LoginAsync(LoginRequestDto dto);
        Task<AuthResponseDto> VerifyOtpAsync(VerifyOtpRequestDto dto);
        Task<AuthResponseDto> RefreshTokenAsync(string refreshToken);
        Task ResendOtpAsync(ResendOtpRequestDto dto);
        Task ForgotPasswordAsync(ForgotPasswordRequestDto dto);
        Task<string> VerifyOtpForResetAsync(VerifyOtpRequestDto dto);
        Task<bool> ResetPasswordAsync(ResetPasswordRequestDto dto);
        Task<IdentityResult> ChangePasswordAsync(ApplicationUser user, string currentPassword, string newPassword);
        Task<IEnumerable<UserDto>> GetAllUsersAsync();
        Task<bool> DeleteUserByEmailAsync(string email);
        Task CreateAdminAsync(RegisterRequestDto dto);
    }
}
