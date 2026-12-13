using Application.Problems.Dtos;
using Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Groups.Queries.Dtos
{
    public record ProblemGroupDto(int Id,
    string Title,
    ProblemDifficulty Difficulty,
    List<string> Topics);
}
