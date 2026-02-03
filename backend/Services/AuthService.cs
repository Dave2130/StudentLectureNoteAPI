using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Configuration;
using StudentLectureNoteAPI.DTOs.Auth;
using StudentLectureNoteAPI.Helpers;
using StudentLectureNoteAPI.Models;
using StudentLectureNoteAPI.Services.Interfaces;
using Microsoft.EntityFrameworkCore;
using StudentLectureNoteAPI.Data;

namespace StudentLectureNoteAPI.Services
{
    public class AuthService : IAuthService
    {
        private readonly UserManager<ApplicationUser> _userMgr;
        private readonly SignInManager<ApplicationUser> _signInMgr;
        private readonly JwtService _jwtService;
        private readonly OtpService _otpService;
        private readonly EmailService _emailService;
        private readonly JwtSettings _jwtSettings;
        private readonly IConfiguration _configuration;
        private readonly AppDbContext _db;
        private readonly IAuditService _audit;

        public AuthService(
            UserManager<ApplicationUser> userMgr,
            SignInManager<ApplicationUser> signInMgr,
            JwtService jwtService,
            OtpService otpService,
            EmailService emailService,
            JwtSettings jwtSettings,
            IConfiguration configuration,
            AppDbContext db,
            IAuditService audit)
        {
            _userMgr = userMgr;
            _signInMgr = signInMgr;
            _jwtService = jwtService;
            _otpService = otpService;
            _emailService = emailService;
            _jwtSettings = jwtSettings;
            _configuration = configuration;
            _db = db;
            _audit = audit;
        }

        public async Task RegisterAsync(RegisterRequestDto dto)
        {
            var user = new ApplicationUser
            {
                UserName = dto.Email.ToLower().Trim(),
                Email = dto.Email.ToLower().Trim()
            };
            var result = await _userMgr.CreateAsync(user, dto.Password);
            if (!result.Succeeded)
                throw new Exception(string.Join("; ", result.Errors.Select(e => e.Description)));

            await _userMgr.AddToRoleAsync(user, "Student");

            var code = _otpService.GenerateOtp();
            
            _db.UserOtps.Add(new UserOtp
            {
                UserId = user.Id,
                Code = code,
                ExpiresAt = DateTimeOffset.UtcNow.AddMinutes(15),
                Purpose = OtpPurpose.Registration
            });
            await _db.SaveChangesAsync();

            await _emailService.SendAsync(user.Email!, "Your OTP Code", $"Your code is {code}");
        }

        public async Task LoginAsync(LoginRequestDto dto)
        {
            var email = dto.Email.Trim().ToLower();
            var user = await _userMgr.FindByEmailAsync(email)
                       ?? throw new Exception("Invalid credentials");

            var signIn = await _signInMgr.CheckPasswordSignInAsync(user, dto.Password, false);
            if (!signIn.Succeeded)
                throw new Exception("Invalid credentials");

            // Verify role if provided
            if (!string.IsNullOrEmpty(dto.Role))
            {
                var isInRole = await _userMgr.IsInRoleAsync(user, dto.Role);
                if (!isInRole)
                    throw new Exception($"Unauthorized: User does not have '{dto.Role}' role.");
            }

            var code = _otpService.GenerateOtp();

            _db.UserOtps.Add(new UserOtp
            {
                UserId = user.Id,
                Code = code,
                ExpiresAt = DateTimeOffset.UtcNow.AddMinutes(15),
                Purpose = OtpPurpose.Login
            });
            await _db.SaveChangesAsync();

            await _emailService.SendAsync(user.Email!, "Your OTP Code", $"Your code is {code}");
        }

        public async Task<AuthResponseDto> VerifyOtpAsync(VerifyOtpRequestDto dto)
        {
            var email = dto.Email.Trim().ToLower();
            var otpRecord = await _db.UserOtps
                .Include(o => o.User)
                .ThenInclude(u => u.RefreshTokens)
                .FirstOrDefaultAsync(o => o.Code == dto.Otp && 
                                          o.User.NormalizedEmail == email.ToUpper() && 
                                          !o.IsUsed && 
                                          o.ExpiresAt > DateTimeOffset.UtcNow &&
                                          (o.Purpose == OtpPurpose.Login || o.Purpose == OtpPurpose.Registration));

            if (otpRecord == null) throw new Exception("Invalid or expired OTP");

            var user = otpRecord.User;
            otpRecord.IsUsed = true;
            await _db.SaveChangesAsync();
                
            // Generate Tokens
            var roles = await _userMgr.GetRolesAsync(user);
            var accessToken = _jwtService.GenerateToken(user, roles);
            var refreshToken = GenerateRefreshToken();
            
            // Save Refresh Token in dedicated table
            user.RefreshTokens.Add(new UserRefreshToken
            {
                Token = refreshToken,
                ExpiresAt = DateTimeOffset.UtcNow.AddDays(7)
            });
            
            await _userMgr.UpdateAsync(user);

            await _audit.LogSecurityAsync("VERIFY_OTP_SUCCESS", user.Id, $"Purpose: {otpRecord.Purpose}");

            return new AuthResponseDto
            {
                Token = accessToken,
                RefreshToken = refreshToken,
                Role = roles.FirstOrDefault() ?? "Student",
                Email = user.Email ?? "",
                ExpiresAt = DateTimeOffset.UtcNow.AddMinutes(_jwtSettings.DurationMinutes)
            };
        }

        public async Task<AuthResponseDto> RefreshTokenAsync(string refreshToken)
        {
             var user = _userMgr.Users
                 .Include(u => u.RefreshTokens)
                 .FirstOrDefault(u => u.RefreshTokens.Any(rt => rt.Token == refreshToken && !rt.IsRevoked && rt.ExpiresAt > DateTimeOffset.UtcNow));
             
             if (user == null)
                 throw new Exception("Invalid or expired refresh token");

             var tokenRecord = user.RefreshTokens.First(rt => rt.Token == refreshToken);
             tokenRecord.IsRevoked = true; // Revoke old token

             var roles = await _userMgr.GetRolesAsync(user);
             var newAccessToken = _jwtService.GenerateToken(user, roles);
             var newRefreshToken = GenerateRefreshToken();

             user.RefreshTokens.Add(new UserRefreshToken
             {
                 Token = newRefreshToken,
                 ExpiresAt = DateTimeOffset.UtcNow.AddDays(7)
             });
             
             await _userMgr.UpdateAsync(user);

             return new AuthResponseDto
             {
                 Token = newAccessToken,
                 RefreshToken = newRefreshToken,
                 Role = roles.FirstOrDefault() ?? "Student",
                 Email = user.Email ?? "",
                 ExpiresAt = DateTimeOffset.UtcNow.AddMinutes(_jwtSettings.DurationMinutes)
             };
        }

        private string GenerateRefreshToken()
        {
            var randomNumber = new byte[64];
            using var rng = System.Security.Cryptography.RandomNumberGenerator.Create();
            rng.GetBytes(randomNumber);
            return Convert.ToBase64String(randomNumber);
        }

        public async Task ResendOtpAsync(ResendOtpRequestDto dto)
        {
            var email = dto.Email.Trim().ToLower();
            var user = await _userMgr.FindByEmailAsync(email);
            
            // Return silently if user not found to prevent enumeration and handle invalid state gracefully
            if (user == null) return;

            var code = _otpService.GenerateOtp();
            
            var purpose = OtpPurpose.Login;
            if (!string.IsNullOrEmpty(dto.Purpose) && Enum.TryParse<OtpPurpose>(dto.Purpose, true, out var parsedPurpose))
            {
                purpose = parsedPurpose;
            }

            _db.UserOtps.Add(new UserOtp
            {
                UserId = user.Id,
                Code = code,
                ExpiresAt = DateTimeOffset.UtcNow.AddMinutes(15),
                Purpose = purpose
            });
            await _db.SaveChangesAsync();

            var title = purpose == OtpPurpose.PasswordReset ? "Password Recovery" : "Verification Code";
            var intro = purpose == OtpPurpose.PasswordReset 
                ? "We received a request to reset your password. Please use the following 6-digit verification code to proceed:" 
                : "Please use the following 6-digit verification code to complete your sign-in or registration:";

            var emailBody = $@"
                <div style='font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;'>
                    <h2 style='color: #6366f1; text-align: center;'>{title}</h2>
                    <p>Hello,</p>
                    <p>{intro}</p>
                    <div style='background-color: #f3f4f6; padding: 20px; text-align: center; border-radius: 8px; margin: 20px 0;'>
                        <span style='font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #1f2937;'>{code}</span>
                    </div>
                    <p style='color: #6b7280; font-size: 14px;'>This code will expire in 15 minutes. If you did not request this code, please ignore this email.</p>
                    <hr style='border: 0; border-top: 1px solid #e0e0e0; margin: 20px 0;'>
                    <p style='font-size: 12px; color: #9ca3af; text-align: center;'>&copy; {DateTime.UtcNow.Year} LectureNotes. All rights reserved.</p>
                </div>";

            await _emailService.SendAsync(user.Email!, $"Your {title}", emailBody);
        }

        public async Task ForgotPasswordAsync(ForgotPasswordRequestDto dto)
        {
            var email = dto.Email.Trim().ToLower();
            var user = await _userMgr.FindByEmailAsync(email);
            if (user == null) return;

            var code = _otpService.GenerateOtp();
            
            _db.UserOtps.Add(new UserOtp
            {
                UserId = user.Id,
                Code = code,
                ExpiresAt = DateTimeOffset.UtcNow.AddMinutes(15),
                Purpose = OtpPurpose.PasswordReset
            });
            await _db.SaveChangesAsync();

            var emailBody = $@"
                <div style='font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;'>
                    <h2 style='color: #6366f1; text-align: center;'>Password Recovery</h2>
                    <p>Hello,</p>
                    <p>We received a request to reset your password. Please use the following 6-digit verification code to proceed:</p>
                    <div style='background-color: #f3f4f6; padding: 20px; text-align: center; border-radius: 8px; margin: 20px 0;'>
                        <span style='font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #1f2937;'>{code}</span>
                    </div>
                    <p style='color: #6b7280; font-size: 14px;'>This code will expire in 15 minutes. If you did not request this, please ignore this email.</p>
                    <hr style='border: 0; border-top: 1px solid #e0e0e0; margin: 20px 0;'>
                    <p style='font-size: 12px; color: #9ca3af; text-align: center;'>&copy; {DateTime.UtcNow.Year} LectureNotes. All rights reserved.</p>
                </div>";

            await _emailService.SendAsync(user.Email!, "Your Reset OTP Code", emailBody);
        }

        public async Task<string> VerifyOtpForResetAsync(VerifyOtpRequestDto dto)
        {
            var email = dto.Email.Trim().ToLower();
            var otpRecord = await _db.UserOtps
                .Include(o => o.User)
                .FirstOrDefaultAsync(o => o.Code == dto.Otp && 
                                          o.User.NormalizedEmail == email.ToUpper() && 
                                          !o.IsUsed && 
                                          o.ExpiresAt > DateTimeOffset.UtcNow && 
                                          o.Purpose == OtpPurpose.PasswordReset);

            if (otpRecord == null) throw new Exception("Invalid or expired OTP");

            otpRecord.IsUsed = true;
            await _db.SaveChangesAsync();

            // Generate the Identity password reset token
            return await _userMgr.GeneratePasswordResetTokenAsync(otpRecord.User);
        }

        public async Task<bool> ResetPasswordAsync(ResetPasswordRequestDto dto)
        {
            var email = dto.Email.Trim().ToLower();
            var user = await _userMgr.FindByEmailAsync(email);
            if (user == null) return false;

            var result = await _userMgr.ResetPasswordAsync(user, dto.Token, dto.NewPassword);
            if (result.Succeeded)
            {
                await _audit.LogSecurityAsync("PASSWORD_RESET_SUCCESS", user.Id);
            }
            return result.Succeeded;
        }

        public async Task<IdentityResult> ChangePasswordAsync(ApplicationUser user, string currentPassword, string newPassword)
        {
            var result = await _userMgr.ChangePasswordAsync(user, currentPassword, newPassword);
            if (result.Succeeded)
            {
                await _audit.LogSecurityAsync("PASSWORD_CHANGE_SUCCESS", user.Id);
            }
            return result;
        }

        public async Task<IEnumerable<UserDto>> GetAllUsersAsync()
        {
            var users = await _userMgr.Users.ToListAsync();
            var result = new List<UserDto>();

            foreach (var user in users)
            {
                var roles = await _userMgr.GetRolesAsync(user);
                result.Add(new UserDto 
                { 
                    Id = user.Id, 
                    Email = user.Email ?? "", 
                    Role = roles.FirstOrDefault() ?? "" 
                });
            }
            
            return result;
        }

        public async Task<bool> DeleteUserByEmailAsync(string email)
        {
            var user = await _userMgr.FindByEmailAsync(email);
            if (user == null) return false;
            var result = await _userMgr.DeleteAsync(user);
            return result.Succeeded;
        }

        public async Task CreateAdminAsync(RegisterRequestDto dto)
        {
            var user = new ApplicationUser
            {
                UserName = dto.Email.ToLower().Trim(),
                Email = dto.Email.ToLower().Trim(),
                EmailConfirmed = true // Admins created by admins are pre-verified
            };
            var result = await _userMgr.CreateAsync(user, dto.Password);
            if (!result.Succeeded)
                throw new Exception(string.Join("; ", result.Errors.Select(e => e.Description)));

            await _userMgr.AddToRoleAsync(user, "Admin");
        }
    }
}
