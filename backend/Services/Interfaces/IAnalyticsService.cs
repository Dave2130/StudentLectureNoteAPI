using System.Threading.Tasks;
using StudentLectureNoteAPI.DTOs.Analytics;

namespace StudentLectureNoteAPI.Services.Interfaces
{
    public interface IAnalyticsService
    {
        Task<AdminStatsDto> GetAdminStatsAsync();
    }
}
