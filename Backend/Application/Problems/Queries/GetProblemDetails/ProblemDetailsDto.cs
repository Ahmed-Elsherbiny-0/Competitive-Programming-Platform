using Application.Problems.Dtos;
using Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Problems.Queries.GetProblemDetails
{
    public  record ProblemDetailsDto(  int Id ,
     string Title ,
     string Statement ,
     string InputFormat ,
     string OutputFormat ,
     string? Constraints ,
     ProblemDifficulty Difficulty ,
     int TimeLimitMs ,
     int MemoryLimitMb,
     List <string>Topics,
     List<TestCaseDto> TestCases,
     List<SubmissionResponseDto> Submissions
     );



    public record SubmissionResponseDto(
    int Id,
    int ProblemId,
    string ProblemTitle,
    Language Language,
    string SourceCode,
    Verdict Verdict,
    int? TimeMs,
    int? MemoryKb,
    int? FailedTestCaseOrder,
    string? CompilerOutput,
    DateTime CreatedAt
);
}

