using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using AutoMapper;
using Microsoft.AspNetCore.Identity;
using StudentLectureNoteAPI.DTOs.Student;
using StudentLectureNoteAPI.Models;
using StudentLectureNoteAPI.Services.Interfaces;

namespace StudentLectureNoteAPI.Services
{
    public class StudentService : IStudentService
    {
        private readonly UserManager<ApplicationUser> _userMgr;
        private readonly IMapper _mapper;

        public StudentService(UserManager<ApplicationUser> userMgr, IMapper mapper)
        {
            _userMgr = userMgr;
            _mapper = mapper;
        }

        public async Task<StudentDto> CreateAsync(StudentCreateDto dto)
        {
            var user = new ApplicationUser
            {
                UserName = dto.Email,
                Email = dto.Email,
                Role = "Student"
            };



            var result = await _userMgr.CreateAsync(user, dto.Password);
            if (!result.Succeeded)
                throw new Exception(result.Errors.First().Description);

            await _userMgr.AddToRoleAsync(user, "Student");
            return _mapper.Map<StudentDto>(user);
        }

        public Task<IEnumerable<StudentDto>> GetAllAsync()
        {
            var users = _userMgr.Users.ToList();
            var dtos = _mapper.Map<IEnumerable<StudentDto>>(users);
            return Task.FromResult(dtos);
        }

        public async Task<StudentDto> GetByIdAsync(string id)
        {
            var user = await _userMgr.FindByIdAsync(id)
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
