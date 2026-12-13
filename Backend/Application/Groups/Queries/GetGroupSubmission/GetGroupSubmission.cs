using Application.Comman;
using Application.Groups.Queries.Dtos;
using Application.Groups.Queries.GetGroups;
using Application.Groups.Specifications;
using Domain.Comman;
using Domain.Entities;
using Domain.Interfaces;
using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Groups.Queries.GetGroupSubmission
{
    public record GetGroupSubmissionQuery(GroupSpecParms Parms,int GroupId) : IRequest<Result<Pagination<GroupSubmissionDto>>>;
    public class GetGroupSubmissionQueryHandler(IGenericRepository<Submission> _submissionRepo) : IRequestHandler<GetGroupSubmissionQuery, Result<Pagination<GroupSubmissionDto>>>
    {
        public async Task<Result<Pagination<GroupSubmissionDto>>> Handle(GetGroupSubmissionQuery query, CancellationToken cancellationToken)
        {
            var result = await _submissionRepo.ListAsync(new GroupSubmissionSpec(query.Parms,query.GroupId));
            var count = await _submissionRepo.CountAsync(new GroupSubmissionSpec(query.Parms,query.GroupId,false));
            var page=new Pagination<GroupSubmissionDto>(query.Parms.PageSize,query.Parms.PageIndex,count,result);
            return Result.Success(page);
        }
    }

}
