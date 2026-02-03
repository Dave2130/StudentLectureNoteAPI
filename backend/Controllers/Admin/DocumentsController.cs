using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using StudentLectureNoteAPI.DTOs.Common;
using StudentLectureNoteAPI.DTOs.Document;
using StudentLectureNoteAPI.Services.Interfaces;

namespace StudentLectureNoteAPI.Controllers.Admin
{
    [Authorize(Roles = "Admin")]
    [ApiController]
    [Route("api/admin/[controller]")]
    public class DocumentsController : ControllerBase
    {
        private readonly IDocumentService _docService;
        public DocumentsController(IDocumentService docService) => _docService = docService;

        // GET /api/admin/documents
        [HttpGet]
        public async Task<IActionResult> GetAll([FromQuery] DocumentFilterParams filter)
        {
            // Admin uses the filtered search to get paged results
            var docs = await _docService.GetAllWithFiltersAsync(filter);
            return Ok(docs);
        }

        // DELETE /api/admin/documents/{id}
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(Guid id)
        {
            await _docService.DeleteAsync(id);
            return NoContent();
        }

        // GET /api/admin/documents/user/{userId}
        [HttpGet("user/{userId}")]
        public async Task<IActionResult> GetByUser(string userId)
        {
            var docs = await _docService.GetMyDocumentsAsync(userId);
            return Ok(docs);
        }
    }
}
