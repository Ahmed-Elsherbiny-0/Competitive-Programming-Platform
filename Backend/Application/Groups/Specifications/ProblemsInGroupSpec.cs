using Domain.Entities;
using Domain.Specifications;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Groups.Specifications
{
    public class ProblemsInGroupSpec:BaseSpecifications<Problem>
    {
        public ProblemsInGroupSpec(List<int> problemIds):base(p => problemIds.Contains(p.Id))
        {
            
        }
    }
}
