using Application.Plans.Dtos;
using Application.Plans.Specifications;
using Domain.Comman;
using Domain.Entities;
using Domain.Interfaces;
using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Plans.Queries.GetAllPlans
{
    public record GetAllPlansQuery():IRequest<Result<IReadOnlyList<PlanDto>>>;
    public class GetAllPlansQueryHandler(IGenericRepository<Plan> _planRepo) : IRequestHandler<GetAllPlansQuery, Result<IReadOnlyList<PlanDto>>>
    {
        public async Task<Result<IReadOnlyList<PlanDto>>> Handle(GetAllPlansQuery request, CancellationToken cancellationToken)
        {
            var res = await _planRepo.ListAsync(new PlanSpec());
            return Result.Success(res);
        }
    }
}
