using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Hosting;
using Microsoft.EntityFrameworkCore;
using StudentLectureNoteAPI.Data;
using StudentLectureNoteAPI.DTOs.Document;
using StudentLectureNoteAPI.Models;
using StudentLectureNoteAPI.Services.Interfaces;

namespace StudentLectureNoteAPI.Services
{
    public class DocumentService : IDocumentService
    {
        private readonly AppDbContext _db;
        private readonly IWebHostEnvironment _env;

        public DocumentService(AppDbContext db, IWebHostEnvironment env)
        {
            _db = db;
            _env = env;
        }

        public async Task<DocumentDto> UploadAsync(CreateDocumentRequest dto, string userId)
        {
            var uploadsFolder = Path.Combine(_env.ContentRootPath, "Uploads");
            if (!Directory.Exists(uploadsFolder))
                Directory.CreateDirectory(uploadsFolder);

            var uniqueName = $"{Guid.NewGuid()}_{dto.File.FileName}";
            var filePath = Path.Combine(uploadsFolder, uniqueName);

            await using (var stream = new FileStream(filePath, FileMode.Create))
                await dto.File.CopyToAsync(stream);

            var doc = new Document
            {
                Id = Guid.NewGuid(),
                Title = dto.Title,
                FileName = dto.File.FileName,
                ContentType = dto.File.ContentType,
                Path = filePath,
                UploadedAt = DateTime.UtcNow,
                UploadedById = userId
            };

            _db.Documents.Add(doc);
            await _db.SaveChangesAsync();

            return new DocumentDto
            {
                Id = doc.Id,
                Title = doc.Title,
                FileName = doc.FileName,
                UploadedAt = doc.UploadedAt
            };
        }

        public async Task<IEnumerable<DocumentDto>> GetAllAsync()
        {
            return await _db.Documents
                .AsNoTracking()
                .OrderByDescending(d => d.UploadedAt)
                .Select(d => new DocumentDto
                {
                    Id = d.Id,
                    Title = d.Title,
                    FileName = d.FileName,
                    UploadedAt = d.UploadedAt
                })
                .ToListAsync();
        }

        public async Task<(byte[] Data, string ContentType, string FileName)> DownloadAsync(Guid id)
        {
            var doc = await _db.Documents.FindAsync(id)
                      ?? throw new Exception("Document not found");

            var data = await File.ReadAllBytesAsync(doc.Path);
            return (data, doc.ContentType, doc.FileName);
        }

        public async Task DeleteAsync(Guid id)
        {
            var doc = await _db.Documents.FindAsync(id)
                      ?? throw new Exception("Document not found");

            if (File.Exists(doc.Path))
                File.Delete(doc.Path);

            _db.Documents.Remove(doc);
            await _db.SaveChangesAsync();
        }
    }
}
