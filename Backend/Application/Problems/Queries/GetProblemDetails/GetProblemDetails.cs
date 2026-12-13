using Application.Comman.Errors;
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

namespace Application.Problems.Queries.GetProblemDetails
{
    public  record GetProblemDetailsQuery(int  problemId,string userId):IRequest<Result<ProblemDetailsDto>>;
    public class GetProblemDetailsQueryHandler(IGenericRepository<Problem>_problemRepo) : IRequestHandler<GetProblemDetailsQuery, Result<ProblemDetailsDto>>
    {
        public async Task<Result<ProblemDetailsDto>> Handle(GetProblemDetailsQuery request, CancellationToken cancellationToken)
        {
            var res = await _problemRepo.GetEntityWithspec(new ProblemDetailsSpec(request.problemId,request.userId));
            if (res is null)
                return Result.Failure<ProblemDetailsDto>(ProblemErrors.NotFound);
            return Result.Success(res);
        }
    }
}
