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

namespace Application.Plans.Queries.GetPlanTopicsProblems
{
    public record GetPlanDetailsQuery( int id ,string userId ):IRequest<Result<PlanDetailsDto>>;
    public class GetPlanDetailsQueryHandler(IGenericRepository<Plan>_planRepo) : IRequestHandler<GetPlanDetailsQuery, Result<PlanDetailsDto>>
    {
        public async Task<Result<PlanDetailsDto>> Handle(GetPlanDetailsQuery request, CancellationToken cancellationToken)
        {
            var res = await _planRepo.GetEntityWithspec(new PlanDetailsSpec(request.id,request.userId ));
            return Result.Success(res);
        }
    }
}
