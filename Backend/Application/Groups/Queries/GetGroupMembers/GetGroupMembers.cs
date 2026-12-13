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

namespace Application.Groups.Queries.GetGroupMembers
{
    public  record GetGroupMembersQuery(GroupSpecParms parm,int GroupId):IRequest<Result<List<GroupMemberDto>>>;
   public class GetGroupMembersQueryHandler(IGenericRepository<Group>_groupRepo) : IRequestHandler<GetGroupMembersQuery, Result<List<GroupMemberDto>>>
    {
        public async Task<Result<List<GroupMemberDto>>> Handle(GetGroupMembersQuery request, CancellationToken cancellationToken)
        {
            var res = await _groupRepo.ListAsync(new GetGroupMembersSpec(request.GroupId));
            var members = res.FirstOrDefault();
            return Result.Success(members);
        }
    }
}
