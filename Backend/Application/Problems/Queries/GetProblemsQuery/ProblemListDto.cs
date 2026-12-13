using Application.Problems.Dtos;
using Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Problems.Queries.GetProblemsQuery
{
 public record ProblemListDto(
    int Id,
    string Title,
    ProblemDifficulty Difficulty,
    List<string>Topics,
      int TotalSubmissions,
    int AcceptedSubmissions,
    double AcceptanceRate,
    ProblemUserStatus Status
   );

}
