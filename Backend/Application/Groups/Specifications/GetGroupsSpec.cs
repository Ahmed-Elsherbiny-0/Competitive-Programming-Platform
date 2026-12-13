using Application.Dtos;
using Application.Groups.Queries.Dtos;
using Application.Groups.Queries.GetGroups;
using Application.Problems;
using Domain.Entities;
using Domain.Specifications;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Linq.Expressions;
using System.Text;
using System.Threading.Tasks;

namespace Application.Groups.Specifications
{
    public  class GetGroupsSpec:BaseSpecifications<Group,GroupDto>
    {
        public GetGroupsSpec(GroupSpecParms parms,string userId, bool applyPaging = true) : base(BuildCriteria(parms,userId))
        {
            AddInclude(x => x.Members);
            AddOrderByDesc(x => x.CreatedAt);
            if (applyPaging)
                AddPagination(parms.PageSize, (parms.PageIndex - 1) * parms.PageSize);
            AddSelect(x => new GroupDto(x.Id, x.Name, x.Description, new PhotoDto(x.Photo.PublicId,x.Photo.Url), x.CreatedAt, x.Members.Count(x => x.IsApproved == true)));
        }
        private static Expression<Func<Group, bool>> BuildCriteria(
            GroupSpecParms parms, string? userId)
        {
            return x =>
                (string.IsNullOrWhiteSpace(parms.Search) || x.Name.Contains(parms.Search)) &&
                (userId == null || x.Members.Any(m => m.ApplicationUserId == userId && m.IsApproved == true));
        }
    }
}
