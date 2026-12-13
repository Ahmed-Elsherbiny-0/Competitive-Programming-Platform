using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Problems.Dtos
{
    public record TestCaseDto(
        int Id,
        string Input,
        string ExpectedOutput,
        bool IsSample,
        int SortOrder
    );

}
