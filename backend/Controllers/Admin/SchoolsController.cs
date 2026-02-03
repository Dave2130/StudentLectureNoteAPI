using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using StudentLectureNoteAPI.DTOs.School;
using StudentLectureNoteAPI.Services.Interfaces;

namespace StudentLectureNoteAPI.Controllers.Admin
{
    [ApiController]
    [Route("api/admin/[controller]")]
    [Authorize(Roles = "Admin,Student")]
    public class SchoolsController : ControllerBase
    {
        private readonly ISchoolService _schoolService;
        public SchoolsController(ISchoolService schoolService) => _schoolService = schoolService;

        // GET /api/admin/schools
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var schools = await _schoolService.GetAllAsync();
            return Ok(schools);
        }

        // GET /api/admin/schools/{id}
        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetById(int id)
        {
            var school = await _schoolService.GetByIdAsync(id);
            if (school == null) return NotFound();
            return Ok(school);
        }

        // POST /api/admin/schools
        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Create([FromBody] CreateSchoolRequestDto dto)
        {
            var school = await _schoolService.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = school.Id }, school);
        }

        // PUT /api/admin/schools/{id}
        [HttpPut("{id:int}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateSchoolRequestDto dto)
        {
            var school = await _schoolService.UpdateAsync(id, dto);
            if (school == null) return NotFound();
            return Ok(school);
        }

        // DELETE /api/admin/schools/{id}
        [HttpDelete("{id:int}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Delete(int id)
        {
            try
            {
                var success = await _schoolService.DeleteAsync(id);
                if (!success) return NotFound();
                return NoContent();
            }
            catch (InvalidOperationException ex)
            {
                return Conflict(new { message = ex.Message });
            }
        }
    }
}
