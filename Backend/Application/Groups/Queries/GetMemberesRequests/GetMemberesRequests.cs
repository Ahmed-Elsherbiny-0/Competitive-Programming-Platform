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

namespace Application.Groups.Queries.GetMemberesRequests
{
    public  record GetMemberesRequestsQuery(int GroupId):IRequest<Result<List<MemberRequestDto>>>;
 public class GetMemberesRequestsQueryHandler(IGenericRepository<Group> _groupRepo) : IRequestHandler<GetMemberesRequestsQuery, Result<List<MemberRequestDto>>>
    {
        public async Task<Result<List<MemberRequestDto>>> Handle(GetMemberesRequestsQuery request, CancellationToken cancellationToken)
        {
            var res = await _groupRepo.GetEntityWithspec(new GetGroupByIdSpec(request.GroupId));
            var members = res.Members.Where(x => x.IsApproved == false).Select(x => new MemberRequestDto(x.ApplicationUserId, x.ApplicationUser.UserName
                ,new PhotoDto( x.ApplicationUser.Photo.PublicId, x.ApplicationUser.Photo.Url), x.JoinedAt)).ToList();
            return Result.Success(members);
        }
    }
}
