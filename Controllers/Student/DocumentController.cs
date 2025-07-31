using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using StudentLectureNoteAPI.DTOs.Document;
using StudentLectureNoteAPI.Services.Interfaces;
using System.Security.Claims;

namespace StudentLectureNoteAPI.Controllers.Student
{
    [Authorize(Roles = "Student")]
    [ApiController]
    [Route("api/student/[controller]")]
    public class DocumentController : ControllerBase
    {
        private readonly IDocumentService _docService;
        public DocumentController(IDocumentService docService) => _docService = docService;

        [HttpPost("upload")]
        public async Task<IActionResult> Upload([FromForm] CreateDocumentRequest dto)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier)!;
            var doc = await _docService.UploadAsync(dto, userId);
            return CreatedAtAction(nameof(Download), new { id = doc.Id }, doc);
        }

        [HttpGet]
        public async Task<IActionResult> List()
        {
            var docs = await _docService.GetAllAsync();
            return Ok(docs);
        }

        [HttpGet("download/{id}")]
        public async Task<IActionResult> Download(Guid id)
        {
            var (data, contentType, fileName) = await _docService.DownloadAsync(id);
            return File(data, contentType, fileName);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(Guid id)
        {
            await _docService.DeleteAsync(id);
            return NoContent();
        }
    }
}
