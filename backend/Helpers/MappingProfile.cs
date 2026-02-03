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
            
            CreateMap<ApplicationUser, StudentDto>()
                .ForMember(dest => dest.FullName, opt => opt.MapFrom(src => !string.IsNullOrEmpty(src.StudentProfile!.FullName) ? src.StudentProfile.FullName : src.Email))
                .ForMember(dest => dest.StudentId, opt => opt.MapFrom(src => src.StudentProfile!.StudentIdentificationNumber));

            CreateMap<ApplicationUser, ProfileResponseDto>()
                .ForMember(dest => dest.FullName, opt => opt.MapFrom(src => src.StudentProfile!.FullName))
                .ForMember(dest => dest.StudentId, opt => opt.MapFrom(src => src.StudentProfile!.StudentIdentificationNumber))
                .ForMember(dest => dest.SchoolId, opt => opt.MapFrom(src => src.StudentProfile!.SchoolId))
                .ForMember(dest => dest.SchoolName, opt => opt.MapFrom(src => src.StudentProfile!.School != null ? src.StudentProfile.School.Name : null))
                .ForMember(dest => dest.CourseId, opt => opt.MapFrom(src => src.StudentProfile!.CourseId))
                .ForMember(dest => dest.CourseName, opt => opt.MapFrom(src => src.StudentProfile!.Course != null ? src.StudentProfile.Course.Title : null))
                .ForMember(dest => dest.AcademicYear, opt => opt.MapFrom(src => src.StudentProfile!.AcademicYear));
        }
    }
}
