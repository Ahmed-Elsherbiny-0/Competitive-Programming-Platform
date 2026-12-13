using Application.Groups.Queries.Dtos;
using Application.Groups.Queries.GetGroups;
using Domain.Entities;
using Domain.Specifications;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Groups.Specifications
{
    public class GroupSubmissionSpec:BaseSpecifications<Submission, GroupSubmissionDto>
    {
        public GroupSubmissionSpec(GroupSpecParms Parms, int GroupId,bool applypagination=true):base(x=>x.GroupId == GroupId)
        {
            AddInclude(x => x.Problem);
            AddInclude(x => x.ApplicationUser);
            if(applypagination)
                AddPagination( Parms.PageSize,Parms.PageSize * (Parms.PageIndex - 1));
            AddSelect(x=> new GroupSubmissionDto(x.Id, x.ProblemId,x.Problem.Title,x.Problem.Difficulty,x.ApplicationUserId,x.ApplicationUser.UserName,x.CreatedAt,x.Verdict));
        }
    }
}
