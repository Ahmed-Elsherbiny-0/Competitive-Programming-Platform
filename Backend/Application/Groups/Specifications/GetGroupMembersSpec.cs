using Application.Dtos;
using Application.Groups.Queries.Dtos;
using Domain.Entities;
using Domain.Enums;
using Domain.Specifications;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Groups.Specifications
{
    public class GetGroupMembersSpec:BaseSpecifications<Group,List<GroupMemberDto>>
    {
        public GetGroupMembersSpec(int groupId):base(g => g.Id == groupId)
        {
            AddInclude(x => x.Members);
            AddInclude(x => x.Submissions);
            AddThenInclude("Members.ApplicationUser");
            AddSelect(x => x.Members.Where(x=>x.IsApproved).Select(m => new GroupMemberDto(m.ApplicationUserId, m.ApplicationUser.UserName,new PhotoDto(m.ApplicationUser.Photo.PublicId, m.ApplicationUser.Photo.Url), m.Role,x.Submissions.Where(x=>x.ApplicationUserId==m.ApplicationUserId&&x.Verdict==Verdict.Accepted).Select(y=>y.ProblemId).Count(), m.JoinedAt)).ToList());
        }
    }
}
