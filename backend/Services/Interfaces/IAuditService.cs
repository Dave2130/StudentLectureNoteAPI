using System.Threading.Tasks;

namespace StudentLectureNoteAPI.Services.Interfaces
{
    public interface IAuditService
    {
        Task LogAsync(string action, string entityName, string? entityId = null, string? details = null);
        Task LogSecurityAsync(string action, string userId, string? details = null, string? ipAddress = null);
    }
}
