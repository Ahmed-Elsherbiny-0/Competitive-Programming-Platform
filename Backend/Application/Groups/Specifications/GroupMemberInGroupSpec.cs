using Domain.Entities;
using Domain.Specifications;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Groups.Specifications
{
    public class GroupMemberInGroupSpec:BaseSpecifications<Group>
    {
        public GroupMemberInGroupSpec(int groupId,string userId):base(g => g.Id == groupId && g.Members.Any(m => m.ApplicationUserId == userId&&m.IsApproved))
        {
            AddInclude(x=>x.Members);
            AddThenInclude("Members.ApplicationUser");
        }
    }
}
