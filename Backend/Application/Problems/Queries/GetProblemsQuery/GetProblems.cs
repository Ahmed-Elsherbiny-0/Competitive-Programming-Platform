using Application.Comman;
using Application.Problems.Specifications;
using Domain.Comman;
using Domain.Entities;
using Domain.Interfaces;
using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Problems.Queries.GetProblemsQuery
{
    public record GetProblemsQuery(ProblemSpecParms Parms,string userId) :IRequest<Result<Pagination<ProblemListDto>>>;
    public class GetProblemsQueryHandler(IGenericRepository<Problem>_problemRepo) : IRequestHandler<GetProblemsQuery, Result<Pagination<ProblemListDto>>>
    {
        public async  Task<Result<Pagination<ProblemListDto>>> Handle(GetProblemsQuery request, CancellationToken cancellationToken)
        {
            var res = await _problemRepo.ListAsync(new ProblemSpec(request.Parms, request.userId));
            var count = await _problemRepo.CountAsync(new ProblemSpec(request.Parms,request.userId,false));
            var page=new Pagination<ProblemListDto>(request.Parms.PageSize, request.Parms.PageIndex,  count,res);
            return Result.Success(page);
        }
    }
}
