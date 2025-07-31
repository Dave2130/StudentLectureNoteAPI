using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using StudentLectureNoteAPI.Models;

namespace StudentLectureNoteAPI.Data
{
    public class AppDbContext : IdentityDbContext<ApplicationUser>
    {
        public AppDbContext(DbContextOptions<AppDbContext> options)
            : base(options)
        {
        }

        public DbSet<Document> Documents { get; set; }
        public DbSet<Course> Courses { get; set; }

        // No need to redeclare 'Users'—it's inherited from IdentityDbContext<ApplicationUser>
    }
}
