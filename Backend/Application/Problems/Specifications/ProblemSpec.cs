using Application.Problems.Dtos;
using Application.Problems.Queries.GetProblemsQuery;
using Domain.Entities;
using Domain.Enums;
using Domain.Specifications;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Linq.Expressions;
using System.Text;
using System.Threading.Tasks;

namespace Application.Problems.Specifications
{
    public class ProblemSpec:BaseSpecifications<Problem,ProblemListDto>
    {
        private static readonly Verdict[] FinishedVerdicts =
        [
            Verdict.Accepted, Verdict.WrongAnswer, Verdict.TimeLimitExceeded,
    Verdict.MemoryLimitExceeded, Verdict.RuntimeError, Verdict.CompilationError
        ];
        public ProblemSpec(ProblemSpecParms parms, string? userId, bool applyPaging = true) :base(BuildCriteria(parms,userId))
        {
            AddInclude(p => p.Topics!);
            AddInclude(x => x.Submissions);
            AddSelect(p => new ProblemListDto(
                p.Id,
                p.Title,
                p.Difficulty,
                p.Topics .Select(x=>x.Title).ToList(),
                p.Submissions.Count(x=> FinishedVerdicts.Contains(x.Verdict)),
                p.Submissions.Count(x=>x.Verdict==Verdict.Accepted),
                p.Submissions.Count(s => FinishedVerdicts.Contains(s.Verdict)) == 0
        ? 0
        : Math.Round(
            100.0 * p.Submissions.Count(s => s.Verdict == Verdict.Accepted)
                  / p.Submissions.Count(s => FinishedVerdicts.Contains(s.Verdict)), 1),

                 userId == null
                ? ProblemUserStatus.Unsolved
                : p.Submissions.Any(s => s.ApplicationUserId == userId && s.Verdict == Verdict.Accepted)
                    ? ProblemUserStatus.Solved
                    : p.Submissions.Any(s => s.ApplicationUserId == userId && FinishedVerdicts.Contains(s.Verdict))
                        ? ProblemUserStatus.Attempted
                        : ProblemUserStatus.Unsolved));

            if (applyPaging)
                AddPagination(parms.PageSize, (parms.PageIndex - 1) * parms.PageSize );
        }
        private static Expression<Func<Problem, bool>> BuildCriteria(ProblemSpecParms parms, string? userId)
        {
            var search = string.IsNullOrWhiteSpace(parms.Search) ? null : parms.Search.Trim().ToLower();
            var difficulty = parms.Difficulty;
            var topicId = parms.TopicId;
            var status = parms.Status;
            return p =>
           (search == null || p.Title.ToLower().Contains(search)) &&
           (difficulty == null || p.Difficulty == difficulty) &&
           (topicId == null || p.Topics.Any(t => t.Id == topicId)) &&
           (status == null ||
               (status == ProblemUserStatus.Solved &&
                   p.Submissions.Any(s => s.ApplicationUserId == userId
                                       && s.Verdict == Verdict.Accepted)) ||
               (status == ProblemUserStatus.Attempted &&
                   !p.Submissions.Any(s => s.ApplicationUserId == userId
                                        && s.Verdict == Verdict.Accepted) &&
                   p.Submissions.Any(s => s.ApplicationUserId == userId
                                       && FinishedVerdicts.Contains(s.Verdict))) ||
               (status == ProblemUserStatus.Unsolved &&
                   !p.Submissions.Any(s => s.ApplicationUserId == userId
                                        && FinishedVerdicts.Contains(s.Verdict))));
        }
    }

}
