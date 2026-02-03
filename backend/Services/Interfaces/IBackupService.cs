using System.Threading.Tasks;

namespace StudentLectureNoteAPI.Services.Interfaces
{
    public interface IBackupService
    {
        Task CreateDatabaseBackupAsync();
        Task<string> GetLatestBackupPathAsync();
    }
}
