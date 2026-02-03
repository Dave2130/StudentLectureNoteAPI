using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace StudentLectureNoteAPI.Migrations
{
    /// <inheritdoc />
    public partial class FixProfileConstraints : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_StudentProfiles_StudentIdentificationNumber",
                table: "StudentProfiles");

            migrationBuilder.AlterColumn<string>(
                name: "StudentIdentificationNumber",
                table: "StudentProfiles",
                type: "nvarchar(50)",
                maxLength: 50,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(50)",
                oldMaxLength: 50);

            migrationBuilder.CreateIndex(
                name: "IX_StudentProfiles_StudentIdentificationNumber",
                table: "StudentProfiles",
                column: "StudentIdentificationNumber",
                unique: true,
                filter: "[StudentIdentificationNumber] IS NOT NULL");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_StudentProfiles_StudentIdentificationNumber",
                table: "StudentProfiles");

            migrationBuilder.AlterColumn<string>(
                name: "StudentIdentificationNumber",
                table: "StudentProfiles",
                type: "nvarchar(50)",
                maxLength: 50,
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(50)",
                oldMaxLength: 50,
                oldNullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_StudentProfiles_StudentIdentificationNumber",
                table: "StudentProfiles",
                column: "StudentIdentificationNumber",
                unique: true);
        }
    }
}
