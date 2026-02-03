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
            try
            {
                await _authService.RegisterAsync(dto);
                return Ok(new { Message = "Registration successful. Check your email for OTP." });
            }
            catch (Exception ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }

        // ✅ POST /api/auth/login
        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginRequestDto dto)
        {
            try {
                await _authService.LoginAsync(dto);
                return Ok(new { Message = "OTP sent to email. Please verify." });
            } catch (Exception ex) {
                return Unauthorized(new { Message = ex.Message });
            }
        }

        // ✅ POST /api/auth/verify-otp
        [HttpPost("verify-otp")]
        public async Task<IActionResult> VerifyOtp([FromBody] VerifyOtpRequestDto dto)
        {
            try {
                var result = await _authService.VerifyOtpAsync(dto);
                SetRefreshTokenCookie(result.RefreshToken);
                
                return Ok(new { 
                    Token = result.Token, 
                    ExpiresAt = result.ExpiresAt 
                });
            } catch (Exception ex) {
                return BadRequest(new { Message = ex.Message });
            }
        }

        // ✅ POST /api/auth/refresh-token
        [HttpPost("refresh-token")]
        public async Task<IActionResult> RefreshToken()
        {
            var refreshToken = Request.Cookies["refreshToken"];
            if (string.IsNullOrEmpty(refreshToken))
                return Unauthorized(new { Message = "No refresh token found." });

            try {
                var result = await _authService.RefreshTokenAsync(refreshToken);
                SetRefreshTokenCookie(result.RefreshToken);

                return Ok(new { 
                    Token = result.Token, 
                    ExpiresAt = result.ExpiresAt 
                });
            } catch (Exception) {
                return Unauthorized(new { Message = "Invalid refresh token." });
            }
        }

        // ✅ POST /api/auth/logout
        [HttpPost("logout")]
        public IActionResult Logout()
        {
            Response.Cookies.Delete("refreshToken");
            return Ok(new { Message = "Logged out successfully." });
        }

        private void SetRefreshTokenCookie(string refreshToken)
        {
            var cookieOptions = new CookieOptions
            {
                HttpOnly = true,
                Expires = DateTime.UtcNow.AddDays(7),
                SameSite = SameSiteMode.Lax,
                Secure = false, // Set to true in production
                Path = "/"
            };
            Response.Cookies.Append("refreshToken", refreshToken, cookieOptions);
        }

        [HttpPost("resend-otp")]
        public async Task<IActionResult> ResendOtp([FromBody] ResendOtpRequestDto dto)
        {
            try {
                await _authService.ResendOtpAsync(dto);
                return Ok(new { Message = "OTP resent successfully." });
            } catch (Exception ex) {
                return BadRequest(new { Message = ex.Message });
            }
        }

        // ✅ POST /api/auth/forgot-password
        [HttpPost("forgot-password")]
        public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordRequestDto dto)
        {
            try {
                await _authService.ForgotPasswordAsync(dto);
                return Ok(new { Message = "If that email exists, an OTP has been sent." });
            } catch (Exception) {
                // We return Ok even on error to prevent email enumeration, but log it if needed
                return Ok(new { Message = "If that email exists, an OTP has been sent." });
            }
        }

        // ✅ POST /api/auth/verify-otp-reset
        [HttpPost("verify-otp-reset")]
        public async Task<IActionResult> VerifyOtpReset([FromBody] VerifyOtpRequestDto dto)
        {
            try {
                var token = await _authService.VerifyOtpForResetAsync(dto);
                return Ok(new { Token = token });
            } catch (Exception ex) {
                return BadRequest(new { Message = ex.Message });
            }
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

        // ✅ POST /api/auth/create-admin (Admin only)
        [HttpPost("create-admin")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> CreateAdmin([FromBody] RegisterRequestDto dto)
        {
            try {
                await _authService.CreateAdminAsync(dto);
                return Ok(new { Message = "Admin account created successfully." });
            } catch (Exception ex) {
                return BadRequest(new { Message = ex.Message });
            }
        }
    }
}
