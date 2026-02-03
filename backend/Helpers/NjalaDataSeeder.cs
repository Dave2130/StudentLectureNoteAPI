using Microsoft.EntityFrameworkCore;
using StudentLectureNoteAPI.Data;
using StudentLectureNoteAPI.Models;

namespace StudentLectureNoteAPI.Helpers
{
    public static class NjalaDataSeeder
    {
        public static async Task SeedAsync(AppDbContext context)
        {
            if (await context.Schools.AnyAsync()) return;

            var sjalaSchools = new List<School>
            {
                new School { Name = "School of Agriculture and Food Sciences" },
                new School { Name = "School of Basic Sciences" },
                new School { Name = "School of Environmental Sciences" },
                new School { Name = "School of Natural Resources Management" },
                new School { Name = "School of Technology" },
                new School { Name = "School of Postgraduate Studies" },
                new School { Name = "School of Education" },
                new School { Name = "School of Social Sciences & Law" },
                new School { Name = "School of Public Health" },
                new School { Name = "School of Nursing" },
                new School { Name = "School of Medicine" },
                new School { Name = "School of Basic Education" }
            };

            await context.Schools.AddRangeAsync(sjalaSchools);
            await context.SaveChangesAsync();

            // Seed Courses for specific schools
            var technologySchool = sjalaSchools.First(s => s.Name == "School of Technology");
            await context.Courses.AddRangeAsync(new List<Course>
            {
                new Course { Title = "BSc Computer Science", Description = "Computer Science undergraduate degree", SchoolId = technologySchool.Id },
                new Course { Title = "BSc Electronics & Telecommunication", Description = "Electronics & Telecommunication undergraduate degree", SchoolId = technologySchool.Id },
                new Course { Title = "BSc Agricultural Engineering", Description = "Agricultural Engineering undergraduate degree", SchoolId = technologySchool.Id }
            });

            var agricultureSchool = sjalaSchools.First(s => s.Name == "School of Agriculture and Food Sciences");
            await context.Courses.AddRangeAsync(new List<Course>
            {
                new Course { Title = "BSc Agriculture (General)", Description = "General Agriculture undergraduate degree", SchoolId = agricultureSchool.Id },
                new Course { Title = "BSc Nutrition & Dietetics", Description = "Nutrition & Dietetics undergraduate degree", SchoolId = agricultureSchool.Id },
                new Course { Title = "BSc Agribusiness", Description = "Agribusiness undergraduate degree", SchoolId = agricultureSchool.Id },
                new Course { Title = "BSc Animal Science", Description = "Animal Science undergraduate degree", SchoolId = agricultureSchool.Id }
            });

            var basicSciencesSchool = sjalaSchools.First(s => s.Name == "School of Basic Sciences");
            await context.Courses.AddRangeAsync(new List<Course>
            {
                new Course { Title = "BSc Biological Sciences", Description = "Biological Sciences undergraduate degree", SchoolId = basicSciencesSchool.Id },
                new Course { Title = "BSc Physics", Description = "Physics undergraduate degree", SchoolId = basicSciencesSchool.Id },
                new Course { Title = "BSc Environmental Chemistry", Description = "Environmental Chemistry undergraduate degree", SchoolId = basicSciencesSchool.Id },
                new Course { Title = "BSc Mathematics & Statistics", Description = "Mathematics & Statistics undergraduate degree", SchoolId = basicSciencesSchool.Id }
            });

            var environmentalSchool = sjalaSchools.First(s => s.Name == "School of Environmental Sciences");
            await context.Courses.AddRangeAsync(new List<Course>
            {
                new Course { Title = "BSc Environment and Sustainable Development", Description = "Environment and Sustainable Development undergraduate degree", SchoolId = environmentalSchool.Id },
                new Course { Title = "BSc Rural Development", Description = "Rural Development undergraduate degree", SchoolId = environmentalSchool.Id }
            });

            var naturalResourcesSchool = sjalaSchools.First(s => s.Name == "School of Natural Resources Management");
            await context.Courses.AddRangeAsync(new List<Course>
            {
                new Course { Title = "BSc Forestry", Description = "Forestry undergraduate degree", SchoolId = naturalResourcesSchool.Id },
                new Course { Title = "BSc Aquaculture & Fisheries Management", Description = "Aquaculture & Fisheries Management undergraduate degree", SchoolId = naturalResourcesSchool.Id },
                new Course { Title = "BSc Wildlife Management & Conservation", Description = "Wildlife Management & Conservation undergraduate degree", SchoolId = naturalResourcesSchool.Id }
            });

            await context.SaveChangesAsync();
        }
    }
}
