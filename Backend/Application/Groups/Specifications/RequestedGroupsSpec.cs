using Domain.Entities;
using Domain.Specifications;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Groups.Specifications
{
    public  class RequestedGroupsSpec:BaseSpecifications<Group,int>
    {
        public RequestedGroupsSpec(string userId):base(x=>x.Members.Any(x=>x.ApplicationUserId==userId&&x.IsApproved==false))
        {
            AddInclude(x=>x.Members);
            AddSelect(x => x.Id);
        }
    }
}
