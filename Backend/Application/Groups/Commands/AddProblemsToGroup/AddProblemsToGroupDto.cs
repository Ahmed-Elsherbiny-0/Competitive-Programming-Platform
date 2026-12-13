using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Groups.Commands.AddProblemsToGroup
{
    public record AddProblemsToGroupDto(int GroupId,List<int> ProblemIds);
}
