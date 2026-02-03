using System;
using System.IO;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Hosting;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using StudentLectureNoteAPI.Data;
using StudentLectureNoteAPI.Services.Interfaces;

namespace StudentLectureNoteAPI.Services
{
    public class BackupService : IBackupService
    {
        private readonly AppDbContext _context;
        private readonly IWebHostEnvironment _env;

        public BackupService(AppDbContext context, IWebHostEnvironment env)
        {
            _context = context;
            _env = env;
        }

        public async Task CreateDatabaseBackupAsync()
        {
            var backupFolder = Path.Combine(_env.ContentRootPath, "Backups");
            if (!Directory.Exists(backupFolder))
                Directory.CreateDirectory(backupFolder);

            var fileName = $"LectureNotes_Backup_{DateTime.Now:yyyyMMdd_HHmmss}.bak";
            var filePath = Path.Combine(backupFolder, fileName);
            
            // Get the current database name
            var dbName = _context.Database.GetDbConnection().Database;
            
            // Execute Raw SQL for Backup
            var sql = $@"BACKUP DATABASE [{dbName}] TO DISK = '{filePath}' WITH FORMAT, MEDIANAME = 'SQLServerBackups', NAME = 'Full Backup of {dbName}';";
            
            await _context.Database.ExecuteSqlRawAsync(sql);
        }

        public Task<string> GetLatestBackupPathAsync()
        {
            var backupFolder = Path.Combine(_env.ContentRootPath, "Backups");
            if (!Directory.Exists(backupFolder))
                return Task.FromResult(string.Empty);

            var files = Directory.GetFiles(backupFolder, "*.bak");
            if (files.Length == 0) return Task.FromResult(string.Empty);

            Array.Sort(files);
            return Task.FromResult(files[^1]);
        }
    }
}
