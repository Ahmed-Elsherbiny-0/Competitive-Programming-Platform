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

namespace Application.Groups.Queries.GetRequestedGroups
{
    public  record GetRequestedGroupsQuery(string  userId):IRequest<Result<IReadOnlyList<int>>>;
    public class GetRequestedGroupsQueryHandler(IGenericRepository<Group> _groupRepo) : IRequestHandler<GetRequestedGroupsQuery, Result<IReadOnlyList<int>>>
    {
        public async Task<Result<IReadOnlyList<int>>> Handle(GetRequestedGroupsQuery request, CancellationToken cancellationToken)
        {
           var res=await  _groupRepo.ListAsync(new RequestedGroupsSpec(request.userId));
            return Result.Success(res);
        }
    }
}
