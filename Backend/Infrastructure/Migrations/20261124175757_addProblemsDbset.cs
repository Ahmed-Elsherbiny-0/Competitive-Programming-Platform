using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class addProblemsDbset : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_PlanProblem_Problem_ProblemId",
                table: "PlanProblem");

            migrationBuilder.DropForeignKey(
                name: "FK_Problem_Topics_TopicId",
                table: "Problem");

            migrationBuilder.DropForeignKey(
                name: "FK_ProblemTestCase_Problem_ProblemId",
                table: "ProblemTestCase");

            migrationBuilder.DropForeignKey(
                name: "FK_Submission_Problem_ProblemId",
                table: "Submission");

            migrationBuilder.DropPrimaryKey(
                name: "PK_Problem",
                table: "Problem");

            migrationBuilder.RenameTable(
                name: "Problem",
                newName: "Problems");

            migrationBuilder.RenameIndex(
                name: "IX_Problem_TopicId",
                table: "Problems",
                newName: "IX_Problems_TopicId");

            migrationBuilder.RenameIndex(
                name: "IX_Problem_Title",
                table: "Problems",
                newName: "IX_Problems_Title");

            migrationBuilder.AddPrimaryKey(
                name: "PK_Problems",
                table: "Problems",
                column: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_PlanProblem_Problems_ProblemId",
                table: "PlanProblem",
                column: "ProblemId",
                principalTable: "Problems",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_Problems_Topics_TopicId",
                table: "Problems",
                column: "TopicId",
                principalTable: "Topics",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);

            migrationBuilder.AddForeignKey(
                name: "FK_ProblemTestCase_Problems_ProblemId",
                table: "ProblemTestCase",
                column: "ProblemId",
                principalTable: "Problems",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_Submission_Problems_ProblemId",
                table: "Submission",
                column: "ProblemId",
                principalTable: "Problems",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_PlanProblem_Problems_ProblemId",
                table: "PlanProblem");

            migrationBuilder.DropForeignKey(
                name: "FK_Problems_Topics_TopicId",
                table: "Problems");

            migrationBuilder.DropForeignKey(
                name: "FK_ProblemTestCase_Problems_ProblemId",
                table: "ProblemTestCase");

            migrationBuilder.DropForeignKey(
                name: "FK_Submission_Problems_ProblemId",
                table: "Submission");

            migrationBuilder.DropPrimaryKey(
                name: "PK_Problems",
                table: "Problems");

            migrationBuilder.RenameTable(
                name: "Problems",
                newName: "Problem");

            migrationBuilder.RenameIndex(
                name: "IX_Problems_TopicId",
                table: "Problem",
                newName: "IX_Problem_TopicId");

            migrationBuilder.RenameIndex(
                name: "IX_Problems_Title",
                table: "Problem",
                newName: "IX_Problem_Title");

            migrationBuilder.AddPrimaryKey(
                name: "PK_Problem",
                table: "Problem",
                column: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_PlanProblem_Problem_ProblemId",
                table: "PlanProblem",
                column: "ProblemId",
                principalTable: "Problem",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_Problem_Topics_TopicId",
                table: "Problem",
                column: "TopicId",
                principalTable: "Topics",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);

            migrationBuilder.AddForeignKey(
                name: "FK_ProblemTestCase_Problem_ProblemId",
                table: "ProblemTestCase",
                column: "ProblemId",
                principalTable: "Problem",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_Submission_Problem_ProblemId",
                table: "Submission",
                column: "ProblemId",
                principalTable: "Problem",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }
    }
}
