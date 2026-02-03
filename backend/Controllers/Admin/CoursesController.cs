using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using StudentLectureNoteAPI.DTOs.Course;
using StudentLectureNoteAPI.Services.Interfaces;

namespace StudentLectureNoteAPI.Controllers.Admin
{
    [ApiController]
    [Route("api/admin/[controller]")]
    [Authorize(Roles = "Admin,Student")]
    public class CoursesController : ControllerBase
    {
        private readonly ICourseService _courseService;
        public CoursesController(ICourseService courseService) => _courseService = courseService;

        // GET /api/admin/courses
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var courses = await _courseService.BrowseAsync();
            return Ok(courses);
        }

        // GET /api/admin/courses/by-school/{schoolId}
        [HttpGet("by-school/{schoolId:int}")]
        public async Task<IActionResult> GetBySchool(int schoolId)
        {
            var courses = await _courseService.GetBySchoolAsync(schoolId);
            return Ok(courses);
        }

        // POST /api/admin/courses
        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Create([FromBody] CreateCourseRequestDto dto)
        {
            var course = await _courseService.CreateAsync(dto);
            return CreatedAtAction(nameof(GetAll), new { id = course.Id }, course);
        }

        // PUT /api/admin/courses/{id}
        [HttpPut("{id:int}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateCourseRequestDto dto)
        {
            var course = await _courseService.UpdateAsync(id, dto);
            if (course == null) return NotFound();
            return Ok(course);
        }

        // DELETE /api/admin/courses/{id}
        [HttpDelete("{id:int}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Delete(int id)
        {
            try
            {
                var success = await _courseService.DeleteAsync(id);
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
