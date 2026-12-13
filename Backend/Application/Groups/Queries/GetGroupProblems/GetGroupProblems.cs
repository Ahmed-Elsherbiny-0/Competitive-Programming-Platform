using Application.Groups.Queries.Dtos;
using Application.Groups.Queries.GetGroups;
using Application.Groups.Specifications;
using Application.Problems.Queries.GetProblemsQuery;
using Domain.Comman;
using Domain.Entities;
using Domain.Interfaces;
using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Groups.Queries.GetGroupProblems
{
    public record GetGroupProblemsQuery(GroupSpecParms parms, int GroupId) : IRequest<Result<List<ProblemGroupDto>>>;
    public class GetGroupProblemsQueryHandler(IGenericRepository<Group> _groupRepo) : IRequestHandler<GetGroupProblemsQuery, Result<List<ProblemGroupDto>>>
    {
        public async Task<Result<List<ProblemGroupDto>>> Handle(GetGroupProblemsQuery request, CancellationToken cancellationToken)
        {
            var group = await _groupRepo.GetEntityWithspec(new GetGroupByIdSpec(request.GroupId));
            var problems = group.Problems.Select(p => new ProblemGroupDto
            (
                 p.Id,
             p.Title,
               p.Difficulty,
                p.Topics.Select(t => t.Title).ToList()
            )).ToList();
            return Result.Success(problems);
        }
    }
}
