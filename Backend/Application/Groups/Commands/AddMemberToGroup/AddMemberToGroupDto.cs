using Domain.Entities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Groups.Commands.AddMemberToGroup
{
    public record AddMemberToGroupDto(int GroupId, string UserName, GroupMemberRole Role);
}
