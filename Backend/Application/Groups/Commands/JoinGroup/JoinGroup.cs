using Application.Comman.Errors;
using Application.Groups.Specifications;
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

namespace Application.Groups.Commands.JoinGroup
{
    public  record JoinGroupCommand(int GroupId, string UserId):IRequest<Result>;
    public class JoinGroupCommandHandler(IGenericRepository<Group>_groupRepo, IGenericRepository<ApplicationUser> _userRepo) : IRequestHandler<JoinGroupCommand, Result>
    {

        public async Task<Result> Handle(JoinGroupCommand request, CancellationToken cancellationToken)
        {
            var group = await _groupRepo.GetEntityWithspec(new GetGroupByIdSpec(request.GroupId));
            if (group == null)
            {
                return Result.Failure(GroupErrors.NotFound);
            }
            var user = await _userRepo.GetEntityWithspec(new GetUserSpec(request.UserId));
            if (user == null)
            {
                return Result.Failure(UserErrors.NotFoundedUser);
            }
            if (group.Members.Any(m => m.ApplicationUserId == request.UserId))
            {
                return Result.Failure(GroupErrors.MemberAlreadyInGroup);
            }
            group.Members.Add(new GroupMember
            {
                
                ApplicationUserId = request.UserId,
                JoinedAt = DateTime.UtcNow,
                Role = GroupMemberRole.Member,
                IsApproved = false
            });
            _groupRepo.UpdateItem(group);
           await  _groupRepo.SaveChangesAsync();
            return Result.Success();
        }
    }
}
