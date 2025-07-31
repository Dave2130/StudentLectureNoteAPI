using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using StudentLectureNoteAPI.DTOs.Auth;
using StudentLectureNoteAPI.Services.Interfaces;

namespace StudentLectureNoteAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly IAuthService _authService;
        public AuthController(IAuthService authService) => _authService = authService;

        // ✅ POST /api/auth/register
        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterRequestDto dto)
        {
            await _authService.RegisterAsync(dto);
            return Ok(new { Message = "Registration successful. Check your email for OTP." });
        }

        // ✅ POST /api/auth/login
        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginRequestDto dto)
        {
            var authResponse = await _authService.LoginAsync(dto);
            return Ok(authResponse);
        }

        // ✅ POST /api/auth/verify-otp?otp=123456
        [HttpPost("verify-otp")]
        public async Task<IActionResult> VerifyOtp([FromQuery] string otp)
        {
            var success = await _authService.VerifyOtpAsync(otp);
            if (!success)
                return BadRequest(new { Message = "Invalid or expired OTP." });

            return Ok(new { Message = "OTP verified successfully." });
        }

        // ✅ POST /api/auth/resend-otp
        [HttpPost("resend-otp")]
        public async Task<IActionResult> ResendOtp([FromBody] ResendOtpRequestDto dto)
        {
            await _authService.ResendOtpAsync(dto);
            return Ok(new { Message = "OTP resent successfully." });
        }

        // ✅ POST /api/auth/forgot-password
        [HttpPost("forgot-password")]
        public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordRequestDto dto)
        {
            await _authService.ForgotPasswordAsync(dto);
            return Ok(new { Message = "If that email exists, a reset link has been sent." });
        }

        // ✅ POST /api/auth/reset-password
        [HttpPost("reset-password")]
        public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordRequestDto dto)
        {
            var success = await _authService.ResetPasswordAsync(dto);
            if (!success)
                return BadRequest(new { Message = "Invalid token or email." });
            return Ok(new { Message = "Password has been reset successfully." });
        }

        // ✅ GET /api/auth/users  (Admin only)
        [HttpGet("users")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetAllUsers()
        {
            var users = await _authService.GetAllUsersAsync();
            return Ok(users);
        }

        // ✅ DELETE /api/auth/delete-user?email=…  (Admin only)
        [HttpDelete("delete-user")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeleteUser([FromQuery] string email)
        {
            var success = await _authService.DeleteUserByEmailAsync(email);
            if (!success)
                return NotFound(new { Message = "User not found or already deleted." });
            return Ok(new { Message = "User deleted successfully." });
        }
    }
}
