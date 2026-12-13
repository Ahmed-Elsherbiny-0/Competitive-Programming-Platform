using Application.Comman.Errors;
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

namespace Application.Groups.Commands.RejectJoinGroup
{
    public record RejectJoinGroupCommand(int GroupId, string MemberId, string AdminId) : IRequest<Result>;

    public class RejectJoinGroupCommandHandler(IGenericRepository<Group> _groupRepo)
        : IRequestHandler<RejectJoinGroupCommand, Result>
    {
        public async Task<Result> Handle(RejectJoinGroupCommand request, CancellationToken cancellationToken)
        {
            var group = await _groupRepo.GetEntityWithspec(new GetGroupByIdSpec(request.GroupId));
            if (group is null)
                return Result.Failure(GroupErrors.NotFound);

            var isAdmin = group.Members.Any(m =>
                m.ApplicationUserId == request.AdminId &&
                m.Role == GroupMemberRole.Admin);

            if (!isAdmin)
                return Result.Failure(GroupErrors.NotAdmin);

            // only pending requests can be rejected
            var member = group.Members.FirstOrDefault(m =>
                m.ApplicationUserId == request.MemberId &&
                m.IsApproved != true);


            group.Members.Remove(member);
            await _groupRepo.SaveChangesAsync();

            return Result.Success();
        }
    }
}
