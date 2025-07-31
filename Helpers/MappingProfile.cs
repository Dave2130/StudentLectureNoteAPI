using AutoMapper;
using StudentLectureNoteAPI.DTOs.Student;
using StudentLectureNoteAPI.Models;

namespace StudentLectureNoteAPI.Helpers
{
    public class MappingProfile : Profile
    {
        public MappingProfile()
        {
            CreateMap<Course, CourseDto>();
            CreateMap<ApplicationUser, StudentDto>();
            // ... other mappings ...
        }
    }
}
