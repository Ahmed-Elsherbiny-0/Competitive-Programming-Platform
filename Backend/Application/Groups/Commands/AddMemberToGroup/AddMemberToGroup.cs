using Application.Comman.Errors;
using Application.Groups.Specifications;
using Application.Plans.Specifications;
using Domain.Comman;
using Domain.Entities;
using Domain.Interfaces;
using Domain.Specifications;
using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Groups.Commands.AddMemberToGroup
{
    public  record AddMemberToGroupCommand(AddMemberToGroupDto dto) :IRequest<Result>; 
    public class AddMemberToGroupCommandHandler(IGenericRepository<Group>_groupRepo,IGenericRepository<ApplicationUser>_userRepo) : IRequestHandler<AddMemberToGroupCommand, Result>
    {
        public async Task<Result> Handle(AddMemberToGroupCommand command, CancellationToken cancellationToken)
        {
           var request = command.dto;
            var group = await _groupRepo.GetItemById(request.GroupId);
            if (group == null)
            {
                return Result.Failure(GroupErrors.NotFound);
            }
            var user = await _userRepo.GetEntityWithspec(new UserEamilOrUserNameSpec(request.UserName));
            if (user == null)
            {
                return Result.Failure(UserErrors.NotFoundedUser);
            }

            var existingMember = await _groupRepo.GetEntityWithspec(new GroupMemberInGroupSpec(group.Id, user.Id));
            if (existingMember != null)
            {
                return Result.Failure(GroupErrors.MemberAlreadyInGroup);
            }
            var groupMember = new GroupMember
            {
                GroupId = group.Id,
                ApplicationUserId = user.Id,
                Role = request.Role,
                IsApproved = true
            };
            group.Members.Add(groupMember);
             _groupRepo.UpdateItem(group);
            await _groupRepo.SaveChangesAsync();
            return Result.Success();
        }
    }
}
