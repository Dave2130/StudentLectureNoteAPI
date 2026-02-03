using System.Collections.Generic;

namespace StudentLectureNoteAPI.DTOs.Analytics
{
    public class AdminStatsDto
    {
        public int TotalStudents { get; set; }
        public int TotalDocuments { get; set; }
        public int TotalSchools { get; set; }
        public List<TopNoteDto> TopNotes { get; set; } = new();
        public List<ActiveCourseDto> ActiveCourses { get; set; } = new();
        public List<RecentActivityDto> RecentSystemLogs { get; set; } = new();
    }

    public class TopNoteDto
    {
        public string Title { get; set; } = string.Empty;
        public int DownloadCount { get; set; }
    }

    public class ActiveCourseDto
    {
        public string CourseTitle { get; set; } = string.Empty;
        public int NoteCount { get; set; }
    }

    public class RecentActivityDto
    {
        public string Action { get; set; } = string.Empty;
        public string Details { get; set; } = string.Empty;
        public string Timestamp { get; set; } = string.Empty;
    }
}
