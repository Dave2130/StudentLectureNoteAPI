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

        public AuthService(
            UserManager<ApplicationUser> userMgr,
            SignInManager<ApplicationUser> signInMgr,
            JwtService jwtService,
            OtpService otpService,
            EmailService emailService,
            JwtSettings jwtSettings,
            IConfiguration configuration)
        {
            _userMgr = userMgr;
            _signInMgr = signInMgr;
            _jwtService = jwtService;
            _otpService = otpService;
            _emailService = emailService;
            _jwtSettings = jwtSettings;
            _configuration = configuration;
        }

        public async Task RegisterAsync(RegisterRequestDto dto)
        {
            var user = new ApplicationUser
            {
                UserName = dto.Email,
                Email = dto.Email,
                Role = dto.Role
            };
            var result = await _userMgr.CreateAsync(user, dto.Password);
            if (!result.Succeeded)
                throw new Exception(string.Join("; ", result.Errors.Select(e => e.Description)));

            await _userMgr.AddToRoleAsync(user, dto.Role);

            var code = _otpService.GenerateOtp();
            user.OtpCode = code;
            user.OtpExpiry = DateTime.UtcNow.AddMinutes(15); // 15‑minute expiry
            await _userMgr.UpdateAsync(user);

            await _emailService.SendAsync(user.Email!, "Your OTP Code", $"Your code is {code}");
        }

        public async Task<AuthResponseDto> LoginAsync(LoginRequestDto dto)
        {
            var user = await _userMgr.FindByEmailAsync(dto.Email)
                       ?? throw new Exception("Invalid credentials");

            var signIn = await _signInMgr.CheckPasswordSignInAsync(user, dto.Password, false);
            if (!signIn.Succeeded)
                throw new Exception("Invalid credentials");

            var code = _otpService.GenerateOtp();
            user.OtpCode = code;
            user.OtpExpiry = DateTime.UtcNow.AddMinutes(15); // 15‑minute expiry
            await _userMgr.UpdateAsync(user);

            await _emailService.SendAsync(user.Email!, "Your OTP Code", $"Your code is {code}");

            return new AuthResponseDto
            {
                Token = _jwtService.GenerateToken(user),
                ExpiresAt = DateTime.UtcNow.AddMinutes(_jwtSettings.DurationMinutes)
            };
        }

        public async Task<bool> VerifyOtpAsync(string otp)
        {
            var user = _userMgr.Users.FirstOrDefault(u => u.OtpCode == otp);
            if (user == null) return false;

            if (user.OtpExpiry > DateTime.UtcNow)
            {
                user.OtpCode = null;
                user.OtpExpiry = null;
                await _userMgr.UpdateAsync(user);
                return true;
            }
            return false;
        }

        public async Task ResendOtpAsync(ResendOtpRequestDto dto)
        {
            var user = await _userMgr.FindByEmailAsync(dto.Email)
                       ?? throw new Exception("User not found");

            var code = _otpService.GenerateOtp();
            user.OtpCode = code;
            user.OtpExpiry = DateTime.UtcNow.AddMinutes(15); // 15‑minute expiry
            await _userMgr.UpdateAsync(user);

            await _emailService.SendAsync(user.Email!, "Your OTP Code", $"Your code is {code}");
        }

        public async Task ForgotPasswordAsync(ForgotPasswordRequestDto dto)
        {
            var user = await _userMgr.FindByEmailAsync(dto.Email);
            if (user == null) return;

            var token = await _userMgr.GeneratePasswordResetTokenAsync(user);
            var clientUrl = _configuration["ClientAppUrl"]!;
            var resetLink = $"{clientUrl}?email={Uri.EscapeDataString(dto.Email)}&token={Uri.EscapeDataString(token)}";

            await _emailService.SendAsync(
                dto.Email,
                "Reset your password",
                $"Click here to reset your password: {resetLink}"
            );
        }

        public async Task<bool> ResetPasswordAsync(ResetPasswordRequestDto dto)
        {
            var user = await _userMgr.FindByEmailAsync(dto.Email);
            if (user == null) return false;

            var result = await _userMgr.ResetPasswordAsync(user, dto.Token, dto.NewPassword);
            return result.Succeeded;
        }

        public async Task<IEnumerable<UserDto>> GetAllUsersAsync()
        {
            return _userMgr.Users
                .Select(u => new UserDto { Id = u.Id, Email = u.Email, Role = u.Role })
                .ToList();
        }

        public async Task<bool> DeleteUserByEmailAsync(string email)
        {
            var user = await _userMgr.FindByEmailAsync(email);
            if (user == null) return false;
            var result = await _userMgr.DeleteAsync(user);
            return result.Succeeded;
        }
    }
}
