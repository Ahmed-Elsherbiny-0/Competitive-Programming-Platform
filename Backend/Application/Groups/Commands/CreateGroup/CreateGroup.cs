using Domain.Comman;
using Domain.Constants;
using Domain.Entities;
using Domain.Interfaces;
using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Groups.Commands.CreateGroup
{
    public record CreateGroupCommand(CreateGroupDto dto, string userId) : IRequest<Result>;

    public class CreateGroupCommandHandler(IGenericRepository<Group> _groupRepo) : IRequestHandler<CreateGroupCommand, Result>
    {
        public async Task<Result> Handle(CreateGroupCommand request, CancellationToken cancellationToken)
        {

            Photo photo = null;
            if (request.dto.Photo == null)
            {
                photo = new Photo
                {
                    Url = PhotoConstant.url,
                    PublicId = PhotoConstant.publicId
                };
            }
            else
            {
                photo = new Photo
                {
                    Url = request.dto.Photo.Url,
                    PublicId = request.dto.Photo.PublicId
                };
            }

            var group = new Group
            {
                Name = request.dto.Name,
                Description = request.dto.Description,
                Photo = photo,
            };
            group.Members.Add(new GroupMember
            {
                ApplicationUserId = request.userId,
                Role = GroupMemberRole.Admin,
                IsApproved = true,
            });
            await _groupRepo.AddItem(group);
            await _groupRepo.SaveChangesAsync();
            return Result.Success();
        }
    }
}
