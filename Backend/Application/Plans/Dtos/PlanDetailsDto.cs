using Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Plans.Dtos
{
    public  record PlanDetailsDto(
        int Id,
    string Title,
    string? Description,
    PlanLevel Level,
    int TopicsCount,
    int ProblemsCount,
    List<PlanTopicDto> Topics
        );
    public record PlanTopicDto(
       int TopicId,
    string Title,
    int Order,
    List<PlanProblemDto> Problems
        );
        public record PlanProblemDto(
    int ProblemId,
    string Title,
    ProblemDifficulty Difficulty,
    int Order,
    bool IsSolved);

}
