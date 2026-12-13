using Application.Plans.Dtos;
using Domain.Entities;
using Domain.Specifications;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Plans.Specifications
{
    public  class PlanSpec:BaseSpecifications<Plan,PlanDto>
    {
        public PlanSpec()
        {
            AddInclude(x => x.PlanProblems);
            AddInclude(x => x.PlanTopics);
            AddSelect(x => new PlanDto(x.Id,x.Title, x.Description, x.Level, x.PlanTopics.Count, x.PlanProblems.Count));
        }
    }
}
