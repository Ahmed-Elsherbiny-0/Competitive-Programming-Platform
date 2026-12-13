using Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Groups.Queries.Dtos
{
    public record GroupSubmissionDto(int SubmissionId, 
        int ProblemId, 
        string ProblemTitle, 
        ProblemDifficulty ProblemDifficulty, 
        string UserId, 
        string UserName, 
        DateTime SubmittedAt, 
        Verdict SubmissionStatus);

}
