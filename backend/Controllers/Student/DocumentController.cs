using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using StudentLectureNoteAPI.DTOs.Common;
using StudentLectureNoteAPI.DTOs.Document;
using StudentLectureNoteAPI.Services.Interfaces;
using System.Security.Claims;

namespace StudentLectureNoteAPI.Controllers.Student
{
    [Authorize] // Base authorization - any authenticated user
    [ApiController]
    [Route("api/student/[controller]")]
    public class DocumentController : ControllerBase
    {
        private readonly IDocumentService _docService;
        public DocumentController(IDocumentService docService) => _docService = docService;

        // Upload a document with optional categorization - Students only
        [HttpPost("upload")]
        [Authorize(Roles = "Student")]
        public async Task<IActionResult> Upload([FromForm] CreateDocumentRequest dto)
        {
            // When DefaultInboundClaimTypeMap is cleared, ClaimsPrincipal uses "sub" directly
            var userId = User.FindFirstValue("sub") ?? User.FindFirstValue(ClaimTypes.NameIdentifier)!;
            var doc = await _docService.UploadAsync(dto, userId);
            return CreatedAtAction(nameof(Download), new { id = doc.Id }, doc);
        }

        // Get only the current user's documents ("My Notes") - Students only
        [HttpGet("my")]
        [Authorize(Roles = "Student")]
        public async Task<IActionResult> GetMyDocuments()
        {
            var userId = User.FindFirstValue("sub") ?? User.FindFirstValue(ClaimTypes.NameIdentifier)!;
            var docs = await _docService.GetMyDocumentsAsync(userId);
            return Ok(docs);
        }

        // Browse all documents with optional filters - Both Student and Admin
        [HttpGet("browse")]
        [Authorize(Roles = "Student,Admin")]
        public async Task<IActionResult> BrowseAll([FromQuery] DocumentFilterParams filter)
        {
            var docs = await _docService.GetAllWithFiltersAsync(filter);
            return Ok(docs);
        }

        // Legacy endpoint - returns all documents - Both roles
        [HttpGet]
        [Authorize(Roles = "Student,Admin")]
        public async Task<IActionResult> List([FromQuery] PaginationParams pagination)
        {
            var docs = await _docService.GetAllAsync(pagination);
            return Ok(docs);
        }

        // Download document - Both Student and Admin
        [HttpGet("download/{id}")]
        [Authorize(Roles = "Student,Admin")]
        public async Task<IActionResult> Download(Guid id)
        {
            var (data, contentType, fileName) = await _docService.DownloadAsync(id);
            return File(data, contentType, fileName);
        }

        // Delete document - only the owner can delete their own documents (Students only)
        [HttpDelete("{id}")]
        [Authorize(Roles = "Student")]
        public async Task<IActionResult> Delete(Guid id)
        {
            var userId = User.FindFirstValue("sub") ?? User.FindFirstValue(ClaimTypes.NameIdentifier)!;
            var success = await _docService.DeleteByUserAsync(id, userId);
            if (!success)
                return NotFound(new { Message = "Document not found or you don't have permission to delete it." });
            return NoContent();
        }
    }
}
