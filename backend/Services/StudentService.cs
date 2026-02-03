using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using AutoMapper;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Identity;
using StudentLectureNoteAPI.DTOs.Common;
using StudentLectureNoteAPI.DTOs.Student;
using StudentLectureNoteAPI.Models;
using StudentLectureNoteAPI.Services.Interfaces;
using StudentLectureNoteAPI.Data;

namespace StudentLectureNoteAPI.Services
{
    public class StudentService : IStudentService
    {
        private readonly UserManager<ApplicationUser> _userMgr;
        private readonly AppDbContext _db;
        private readonly IMapper _mapper;

        public StudentService(UserManager<ApplicationUser> userMgr, AppDbContext db, IMapper mapper)
        {
            _userMgr = userMgr;
            _db = db;
            _mapper = mapper;
        }

        public async Task<StudentDto> CreateAsync(StudentCreateDto dto)
        {
            var user = new ApplicationUser
            {
                UserName = dto.Email,
                Email = dto.Email
            };



            var result = await _userMgr.CreateAsync(user, dto.Password);
            if (!result.Succeeded)
                throw new Exception(result.Errors.First().Description);

            await _userMgr.AddToRoleAsync(user, "Student");

            // Initialize StudentProfile
            user.StudentProfile = new StudentProfile
            {
                StudentIdentificationNumber = dto.Email.Split('@')[0], 
                SchoolId = null, 
                CourseId = null,
                AcademicYear = 1
            };
            await _userMgr.UpdateAsync(user);

            return _mapper.Map<StudentDto>(user);
        }

        public async Task<PagedResult<StudentDto>> GetAllAsync(PaginationParams pagination, string? keyword)
        {
            // Filter to only show users in the "Student" role
            var studentRole = await _db.Roles.FirstOrDefaultAsync(r => r.Name == "Student");
            var query = _userMgr.Users.AsQueryable();

            if (studentRole != null)
            {
                query = query.Where(u => _db.UserRoles.Any(ur => ur.UserId == u.Id && ur.RoleId == studentRole.Id));
            }

            if (!string.IsNullOrEmpty(keyword))
            {
                var lowerKeyword = keyword.ToLower();
                query = query.Where(u => 
                    (u.Email != null && u.Email.ToLower().Contains(lowerKeyword)) || 
                    (u.UserName != null && u.UserName.ToLower().Contains(lowerKeyword)));
            }

            var totalCount = await query.CountAsync();

            var users = await query
                .Include(u => u.StudentProfile)
                .Skip((pagination.PageNumber - 1) * pagination.PageSize)
                .Take(pagination.PageSize)
                .ToListAsync();

            var dtos = _mapper.Map<List<StudentDto>>(users);

            return new PagedResult<StudentDto>(dtos, totalCount, pagination.PageNumber, pagination.PageSize);
        }

        public async Task<StudentDto> GetByIdAsync(string id)
        {
            var user = await _userMgr.Users
                       .Include(u => u.StudentProfile)
                       .FirstOrDefaultAsync(u => u.Id == id)
                       ?? throw new Exception("Student not found");
            return _mapper.Map<StudentDto>(user);
        }

        public async Task DeleteAsync(string id)
        {
            var user = await _userMgr.FindByIdAsync(id)
                       ?? throw new Exception("Student not found");
            await _userMgr.DeleteAsync(user);
        }
        public async Task DeleteByEmailAsync(string email)
        {
            var user = await _userMgr.FindByEmailAsync(email)
                       ?? throw new Exception("Student not found");
            await _userMgr.DeleteAsync(user);
        }

    }
}
