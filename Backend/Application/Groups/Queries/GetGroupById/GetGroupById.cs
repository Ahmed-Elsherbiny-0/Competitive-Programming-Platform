using Application.Comman.Errors;
using Application.Dtos;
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

namespace Application.Groups.Queries.GetGroupById
{
    public record GetGroupByIdQuery(int GroupId) : IRequest<Result<GroupDto>>;
    public class GetGroupByIdQueryHandler(IGenericRepository<Group> _groupRepository) : IRequestHandler<GetGroupByIdQuery, Result<GroupDto>>
    {
 
        public async Task<Result<GroupDto>> Handle(GetGroupByIdQuery request, CancellationToken cancellationToken)
        {
            var group = await _groupRepository.GetEntityWithspec(new GetGroupByIdSpec(request.GroupId));
            var groupDto = new GroupDto(group.Id, group.Name, group.Description,new PhotoDto(group.Photo.PublicId,group.Photo.Url), group.CreatedAt, group.Members.Count(x=>x.IsApproved));
            return Result.Success(groupDto);
        }
    }

}
