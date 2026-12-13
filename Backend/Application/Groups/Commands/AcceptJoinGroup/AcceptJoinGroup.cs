using Application.Comman.Errors;
using Application.Groups.Queries.GetGroupById;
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

namespace Application.Groups.Commands.AcceptJoinGroup
{
    public record AcceptJoinGroupCommand(int GroupId, string MemberId) : IRequest<Result>;
    public class AcceptJoinGroupCommandHandler(IGenericRepository<Group> _groupRepository) : IRequestHandler<AcceptJoinGroupCommand, Result>
    {
        public async Task<Result> Handle(AcceptJoinGroupCommand request, CancellationToken cancellationToken)
        {
            var group = await _groupRepository.GetEntityWithspec(new GetGroupByIdSpec(request.GroupId));
            if (group == null)
            {
                return Result.Failure(GroupErrors.NotFound);
            }
            var member = group.Members.FirstOrDefault(m => m.ApplicationUserId == request.MemberId);
            if (member == null)
            {
                return Result.Failure(GroupErrors.MemberNotFound);
            }
            member.IsApproved = true;
             _groupRepository.UpdateItem(group);
           await  _groupRepository.SaveChangesAsync();
            return Result.Success();
        }
    }

}
