using System.Collections.Generic;
using System.Threading.Tasks;
using StudentLectureNoteAPI.DTOs.Announcement;
using StudentLectureNoteAPI.DTOs.Common;

namespace StudentLectureNoteAPI.Services.Interfaces
{
    public interface IAnnouncementService
    {
        Task<AnnouncementDto> CreateAnnouncementAsync(CreateAnnouncementRequest dto, string userId);
        Task<IEnumerable<AnnouncementDto>> GetAnnouncementsAsync(int? schoolId = null, int? courseId = null);
        Task<AnnouncementDto?> GetByIdAsync(int id);
        Task DeleteAsync(int id);
    }
}
