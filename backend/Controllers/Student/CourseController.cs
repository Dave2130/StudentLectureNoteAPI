// Controllers/Student/CourseController.cs
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

[ApiController]
[Route("api/student/[controller]")]
[Authorize] // Base authorization - any authenticated user
public class CourseController : ControllerBase
{
    private readonly ICourseService _svc;
    public CourseController(ICourseService svc) => _svc = svc;

    // Browse courses - Both Student and Admin can access
    [HttpGet("browse")]
    [Authorize(Roles = "Student,Admin")]
    public async Task<IActionResult> Browse() =>
        Ok(await _svc.BrowseAsync());

    // Search courses - Both Student and Admin can access
    [HttpGet("search")]
    [Authorize(Roles = "Student,Admin")]
    public async Task<IActionResult> Search([FromQuery] string keyword) =>
        Ok(await _svc.SearchAsync(keyword));

    // Filter courses - Both Student and Admin can access
    [HttpGet("filter")]
    [Authorize(Roles = "Student,Admin")]
    public async Task<IActionResult> Filter([FromQuery] string? keyword) =>
        Ok(await _svc.FilterAsync(keyword));

    // Create course - Admin only
    [HttpPost("create")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Create([FromBody] CreateCourseRequestDto dto) =>
        Ok(await _svc.CreateAsync(dto));

    // Update course - Admin only
    [HttpPut("update/{id:int}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateCourseRequestDto dto)
    {
        var updated = await _svc.UpdateAsync(id, dto);
        if (updated == null) return NotFound();
        return Ok(updated);
    }

    // Delete course - Admin only
    [HttpDelete("delete/{id:int}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(int id)
    {
        var success = await _svc.DeleteAsync(id);
        if (!success) return NotFound();
        return Ok();
    }
}
