using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using StudentLectureNoteAPI.Data;
using StudentLectureNoteAPI.DTOs.Student;
using StudentLectureNoteAPI.Models;
using StudentLectureNoteAPI.Helpers;
using StudentLectureNoteAPI.DTOs.Auth;
using StudentLectureNoteAPI.Services.Interfaces;
using System.Security.Claims;

namespace StudentLectureNoteAPI.Controllers.Student
{
    [Authorize(Roles = "Student,Admin")]
    [ApiController]
    [Route("api/student/[controller]")]
    public class ProfileController : ControllerBase
    {
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly AppDbContext _db;

        public ProfileController(UserManager<ApplicationUser> userManager, AppDbContext db)
        {
            _userManager = userManager;
            _db = db;
        }

        // GET /api/student/profile
        [HttpGet]
        public async Task<IActionResult> GetProfile()
        {
            var userId = User.FindFirstValue("sub") ?? User.FindFirstValue(ClaimTypes.NameIdentifier)!;
            var user = await _userManager.Users
                .Include(u => u.StudentProfile)
                    .ThenInclude(p => p!.School)
                .Include(u => u.StudentProfile)
                    .ThenInclude(p => p!.Course)
                .FirstOrDefaultAsync(u => u.Id == userId);

            if (user == null) return NotFound();

            var roles = await _userManager.GetRolesAsync(user);

            return Ok(new ProfileResponseDto
            {
                Id = user.Id,
                Email = user.Email!,
                FullName = user.StudentProfile?.FullName,
                Role = roles.FirstOrDefault(),
                StudentId = user.StudentProfile?.StudentIdentificationNumber,
                SchoolId = user.StudentProfile?.SchoolId,
                SchoolName = user.StudentProfile?.School?.Name,
                CourseId = user.StudentProfile?.CourseId,
                CourseName = user.StudentProfile?.Course?.Title,
                AcademicYear = user.StudentProfile?.AcademicYear,
                ProfilePictureUrl = user.ProfilePictureUrl,
                IsDarkMode = user.StudentProfile?.IsDarkMode ?? false,
                EmailNotificationsEnabled = user.StudentProfile?.EmailNotificationsEnabled ?? true,
                NoteRecommendationsEnabled = user.StudentProfile?.NoteRecommendationsEnabled ?? true
            });
        }

        // PUT /api/student/profile
        [HttpPut]
        public async Task<IActionResult> UpdateProfile([FromBody] UpdateProfileRequestDto dto)
        {
            var userId = User.FindFirstValue("sub") ?? User.FindFirstValue(ClaimTypes.NameIdentifier)!;
            var user = await _userManager.Users
                .Include(u => u.StudentProfile)
                .FirstOrDefaultAsync(u => u.Id == userId);

            if (user == null) return NotFound();

            // Update or Initialize StudentProfile
            if (user.StudentProfile == null)
            {
                user.StudentProfile = new StudentProfile { UserId = user.Id };
            }

            if (dto.FullName != null) user.StudentProfile.FullName = StringHelper.ToTitleCase(dto.FullName);
            
            // Only update student-specific fields if the user is a Student (prevents overwriting Admin metadata)
            // or if the fields are explicitly provided in the request.
            if (User.IsInRole("Student"))
            {
                user.StudentProfile.StudentIdentificationNumber = dto.StudentId?.ToUpper().Trim();
                user.StudentProfile.SchoolId = dto.SchoolId;
                user.StudentProfile.CourseId = dto.CourseId;
                user.StudentProfile.AcademicYear = dto.AcademicYear;
            }

            // Global preferences (for all roles)
            if (dto.IsDarkMode.HasValue) user.StudentProfile.IsDarkMode = dto.IsDarkMode.Value;
            if (dto.EmailNotificationsEnabled.HasValue) user.StudentProfile.EmailNotificationsEnabled = dto.EmailNotificationsEnabled.Value;
            if (dto.NoteRecommendationsEnabled.HasValue) user.StudentProfile.NoteRecommendationsEnabled = dto.NoteRecommendationsEnabled.Value;
            
            user.StudentProfile.UpdatedAt = DateTimeOffset.UtcNow;

            var result = await _userManager.UpdateAsync(user);
            if (!result.Succeeded)
                return BadRequest(new { Message = string.Join("; ", result.Errors.Select(e => e.Description)) });

            // Fetch again with Includes for the response
            return await GetProfile();
        }

        // POST /api/student/profile/change-password
        [HttpPost("change-password")]
        public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordRequestDto dto, [FromServices] IAuthService authService)
        {
            var userId = User.FindFirstValue("sub") ?? User.FindFirstValue(ClaimTypes.NameIdentifier)!;
            var user = await _userManager.FindByIdAsync(userId);
            if (user == null) return NotFound();

            var result = await authService.ChangePasswordAsync(user, dto.CurrentPassword, dto.NewPassword);
            if (!result.Succeeded)
                return BadRequest(new { Message = string.Join("; ", result.Errors.Select(e => e.Description)) });

            return Ok(new { Message = "Password changed successfully." });
        }

        // POST /api/student/profile/picture
        [HttpPost("picture")]
        public async Task<IActionResult> UploadProfilePicture(IFormFile file)
        {
            if (file == null || file.Length == 0)
                return BadRequest("No file uploaded.");

            var allowedExtensions = new[] { ".jpg", ".jpeg", ".png", ".webp" };
            var extension = Path.GetExtension(file.FileName).ToLower();
            if (!allowedExtensions.Contains(extension))
                return BadRequest("Invalid file type. Only JPG, PNG and WebP are allowed.");

            if (file.Length > 2 * 1024 * 1024) // 2MB limit
                return BadRequest("File size exceeds 2MB limit.");

            var userId = User.FindFirstValue("sub") ?? User.FindFirstValue(ClaimTypes.NameIdentifier)!;
            var user = await _userManager.FindByIdAsync(userId);
            if (user == null) return NotFound();

            // Create Profile directory if not exists
            var profileUploadsDir = Path.Combine(Directory.GetCurrentDirectory(), "Uploads", "Profiles");
            if (!Directory.Exists(profileUploadsDir))
                Directory.CreateDirectory(profileUploadsDir);

            // Delete old picture if exists
            if (!string.IsNullOrEmpty(user.ProfilePictureUrl))
            {
                var oldPath = Path.Combine(Directory.GetCurrentDirectory(), user.ProfilePictureUrl.TrimStart('/'));
                if (System.IO.File.Exists(oldPath))
                    System.IO.File.Delete(oldPath);
            }

            var fileName = $"{userId}_{DateTime.UtcNow.Ticks}{extension}";
            var filePath = Path.Combine(profileUploadsDir, fileName);

            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await file.CopyToAsync(stream);
            }

            user.ProfilePictureUrl = $"/Uploads/Profiles/{fileName}";
            await _userManager.UpdateAsync(user);

            return Ok(new { ProfilePictureUrl = user.ProfilePictureUrl });
        }

        // DELETE /api/student/profile/picture
        [HttpDelete("picture")]
        public async Task<IActionResult> DeleteProfilePicture()
        {
            var userId = User.FindFirstValue("sub") ?? User.FindFirstValue(ClaimTypes.NameIdentifier)!;
            var user = await _userManager.FindByIdAsync(userId);
            if (user == null) return NotFound();

            if (!string.IsNullOrEmpty(user.ProfilePictureUrl))
            {
                var oldPath = Path.Combine(Directory.GetCurrentDirectory(), user.ProfilePictureUrl.TrimStart('/'));
                if (System.IO.File.Exists(oldPath))
                    System.IO.File.Delete(oldPath);

                user.ProfilePictureUrl = null;
                await _userManager.UpdateAsync(user);
            }

            return Ok(new { Message = "Profile picture deleted successfully." });
        }
    }
}
