using Domain.Comman;
using Microsoft.AspNetCore.Http;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Comman.Errors
{
    public static  class GroupErrors
    {
        public static readonly Error NotFound = new("Group.NotFound", "Group not found.", StatusCodes.Status404NotFound);
        public static readonly Error MemberAlreadyInGroup = new("Group.MemberAlreadyInGroup", "Member Already In Group", StatusCodes.Status400BadRequest);
        public static readonly Error MemberNotFound = new("Group.MemberNotFound", "Member Not Found", StatusCodes.Status404NotFound);
        public static readonly Error CanNotAddMember = new("Group.CanNotAddMember", "Can't AddMember", StatusCodes.Status403Forbidden);
        public static readonly Error NotAdmin = new("Group.NotAdmin", "you are not Admin", StatusCodes.Status400BadRequest);
    }
}
