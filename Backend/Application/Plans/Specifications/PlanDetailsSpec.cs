using Application.Plans.Dtos;
using Domain.Entities;
using Domain.Enums;
using Domain.Specifications;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Plans.Specifications
{
    public  class PlanDetailsSpec:BaseSpecifications<Plan,PlanDetailsDto>
    {
        public PlanDetailsSpec(int id ,string userid):base(x=>x.Id==id)
        {
            AddInclude(x=>x.PlanTopics);
           AddInclude(x=>x.PlanProblems);
            AddInclude(x=>x.PlanProblems);
            AddSelect(x => new PlanDetailsDto(
                x.Id,
                x.Title,
                x.Description,
                x.Level,
                x.PlanTopics.Count,
                x.PlanProblems.Count,
                x.PlanTopics.OrderBy(x => x.Order).Select(y => new PlanTopicDto(
                                                        y.TopicId,
                                                        y.Topic.Title,
                                                        y.Order,
                                                        x.PlanProblems.Where(z => z.Problem.Topics.Any(s => s.Id == y.TopicId))
                                                                        .OrderBy(d => d.Order)
                                                                        .Select(r => new PlanProblemDto(
                                                                            r.ProblemId,
                                                                            r.Problem.Title,
                                                                            r.Problem.Difficulty,
                                                                            r.Order,
                                                                            r.Problem.Submissions.Any(x => x.ApplicationUserId == userid&&x.Verdict==Verdict.Accepted)
                                                                            )
                                                                        ).ToList())


                ).ToList()));
        }
    }
}
