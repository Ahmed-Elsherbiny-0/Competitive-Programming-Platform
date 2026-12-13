using Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Plans.Dtos
{
    public  record PlanDto(int Id,string Title, string? Description, PlanLevel Level,int TopicsCount,int ProblemsCount);
}
