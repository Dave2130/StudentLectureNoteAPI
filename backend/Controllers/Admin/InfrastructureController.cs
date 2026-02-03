using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using StudentLectureNoteAPI.Services.Interfaces;

namespace StudentLectureNoteAPI.Controllers.Admin
{
    [Authorize(Roles = "Admin")]
    [ApiController]
    [Route("api/admin/[controller]")]
    public class InfrastructureController : ControllerBase
    {
        private readonly IBackupService _backupService;

        public InfrastructureController(IBackupService backupService)
        {
            _backupService = backupService;
        }

        [HttpPost("backup")]
        public async Task<IActionResult> TriggerBackup()
        {
            await _backupService.CreateDatabaseBackupAsync();
            return Ok(new { Message = "Backup initiated successfully." });
        }

        [HttpGet("backup/latest")]
        public async Task<IActionResult> GetLatestBackup()
        {
            var path = await _backupService.GetLatestBackupPathAsync();
            if (string.IsNullOrEmpty(path)) return NotFound("No backups found.");
            return Ok(new { Path = path });
        }
    }
}
