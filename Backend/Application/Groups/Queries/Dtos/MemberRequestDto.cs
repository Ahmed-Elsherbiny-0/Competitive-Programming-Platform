using Application.Dtos;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Groups.Queries.Dtos
{
   public  record  MemberRequestDto(string UserId, string UserName, PhotoDto photo, DateTime RequestedAt);
}
