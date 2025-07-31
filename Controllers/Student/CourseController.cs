// Controllers/Student/CourseController.cs
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

[ApiController]
[Route("api/student/[controller]")]
[Authorize(Roles = "Student")]
public class CourseController : ControllerBase
{
    private readonly ICourseService _svc;
    public CourseController(ICourseService svc) => _svc = svc;

    [HttpGet("browse")]
    public async Task<IActionResult> Browse() =>
        Ok(await _svc.BrowseAsync());

    [HttpGet("search")]
    public async Task<IActionResult> Search([FromQuery] string keyword) =>
        Ok(await _svc.SearchAsync(keyword));

    [HttpGet("filter")]
    public async Task<IActionResult> Filter([FromQuery] string? keyword) =>
        Ok(await _svc.FilterAsync(keyword));

    [HttpPost("create")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Create([FromBody] CreateCourseRequestDto dto) =>
        Ok(await _svc.CreateAsync(dto));

    [HttpPut("update/{id:int}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateCourseRequestDto dto)
    {
        var updated = await _svc.UpdateAsync(id, dto);
        if (updated == null) return NotFound();
        return Ok(updated);
    }

    [HttpDelete("delete/{id:int}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(int id)
    {
        var success = await _svc.DeleteAsync(id);
        if (!success) return NotFound();
        return Ok();
    }
}
