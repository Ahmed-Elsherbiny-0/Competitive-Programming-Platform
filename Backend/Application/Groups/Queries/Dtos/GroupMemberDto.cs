using Application.Dtos;
using Domain.Entities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Groups.Queries.Dtos
{
    public record GroupMemberDto(string UserId,  string UserName, PhotoDto photo,GroupMemberRole Role,int CountProblemSolved ,DateTime JoinedAt);
}
