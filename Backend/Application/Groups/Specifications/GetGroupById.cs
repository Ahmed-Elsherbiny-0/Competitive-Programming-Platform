using Domain.Entities;
using Domain.Specifications;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Groups.Specifications
{
    public class GetGroupByIdSpec:BaseSpecifications<Group>
    {
        public GetGroupByIdSpec(int groupId):base(g => g.Id == groupId)
        {
            AddInclude(x => x.Members);
            AddInclude(x => x.Problems);
            AddInclude(x => x.Photo);
            AddThenInclude("Problems.Topics");
            AddThenInclude("Members.ApplicationUser");
            AddThenInclude("Members.ApplicationUser.Photo");
        }
    }
}
