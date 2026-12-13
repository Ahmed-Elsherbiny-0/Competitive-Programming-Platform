using Application.Problems.Dtos;
using Application.Problems.Queries.GetProblemDetails;
using Domain.Entities;
using Domain.Specifications;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Problems.Specifications
{
    internal class ProblemDetailsSpec:BaseSpecifications<Problem, ProblemDetailsDto>
    {
        public ProblemDetailsSpec(int problemId,string userId):base(p => p.Id == problemId)
        {
             AddInclude(p => p.TestCases);
                AddInclude(p => p.Topics);
            AddInclude(p => p.Submissions);
            AddSelect(x=>new ProblemDetailsDto(
                x.Id,
                x.Title,
                x.Statement,
                x.InputFormat,
                x.OutputFormat,
                x.Constraints,
                x.Difficulty,
                x.TimeLimitMs,
                x.MemoryLimitMb,
                x.Topics.Select(t => t.Title).ToList(),
                x.TestCases.Select(tc => new TestCaseDto(tc.Id, tc.Input, tc.ExpectedOutput, tc.IsSample, tc.SortOrder)).ToList(),
                x.Submissions.Where(r=>r.ApplicationUserId == userId).Select(s => new SubmissionResponseDto(
                    s.Id,
                    s.ProblemId,
                    s.Problem.Title,
                    s.Language,
                    s.SourceCode,
                    s.Verdict,
                    s.TimeMs,
                    s.MemoryKb,
                    s.FailedTestCaseOrder,
                    s.CompilerOutput,
                    s.CreatedAt
                )).ToList()
            ));
        }
    }
}
