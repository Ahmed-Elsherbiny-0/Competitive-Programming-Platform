using Application.Comman;
using Application.Groups.Queries.Dtos;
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

namespace Application.Groups.Queries.GetGroups
{
    public record GetGroupsQuery(GroupSpecParms Parms,string userId):IRequest<Result<Pagination<GroupDto>>>;
    public class GetGroupsQueryHandler(IGenericRepository<Group>_groupRepo) : IRequestHandler<GetGroupsQuery, Result<Pagination<GroupDto>>>
    {
        public async Task<Result<Pagination<GroupDto>>> Handle(GetGroupsQuery request, CancellationToken cancellationToken)
        {
            var res= await _groupRepo.ListAsync(new GetGroupsSpec(request.Parms, request.userId ));
            var count= await _groupRepo.CountAsync(new GetGroupsSpec(request.Parms, request.userId, false));
            var page=new Pagination<GroupDto>(request.Parms.PageSize,request.Parms.PageIndex,count,res);
            return Result.Success(page);
        }
    }
}
