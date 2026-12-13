using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class modifyproblemtopics : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Problems_Topics_TopicId",
                table: "Problems");

            migrationBuilder.DropIndex(
                name: "IX_Problems_TopicId",
                table: "Problems");

            migrationBuilder.DropColumn(
                name: "TopicId",
                table: "Problems");

            migrationBuilder.CreateTable(
                name: "ProblemTopic",
                columns: table => new
                {
                    ProblemsId = table.Column<int>(type: "int", nullable: false),
                    TopicsId = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ProblemTopic", x => new { x.ProblemsId, x.TopicsId });
                    table.ForeignKey(
                        name: "FK_ProblemTopic_Problems_ProblemsId",
                        column: x => x.ProblemsId,
                        principalTable: "Problems",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_ProblemTopic_Topics_TopicsId",
                        column: x => x.TopicsId,
                        principalTable: "Topics",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_ProblemTopic_TopicsId",
                table: "ProblemTopic",
                column: "TopicsId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "ProblemTopic");

            migrationBuilder.AddColumn<int>(
                name: "TopicId",
                table: "Problems",
                type: "int",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_Problems_TopicId",
                table: "Problems",
                column: "TopicId");

            migrationBuilder.AddForeignKey(
                name: "FK_Problems_Topics_TopicId",
                table: "Problems",
                column: "TopicId",
                principalTable: "Topics",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);
        }
    }
}
